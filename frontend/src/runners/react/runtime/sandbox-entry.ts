// Сборка для просмотра: public/runtimes/react/<hash>/sandbox.js. Живёт в iframe с непрозрачным origin и без сети.
import { Component, createElement, type ComponentType, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { createConsole, errorText } from '../../js/console.ts'
import type { FromSandbox, ToSandbox } from '../protocol.ts'
import { requireModule } from './modules.ts'

/** Сколько код может занимать вкладку без перерыва. */
const BUSY_LIMIT = 1500

const scope = window as unknown as Record<string, unknown>
const parentWindow = window.parent
const send = (m: FromSandbox) => { parentWindow.postMessage(m, '*') }
const fail = (e: unknown) => { send({ type: 'error', text: e instanceof Error ? errorText(e) : String(e) }) }
const define = (name: string, value: unknown) => { Object.defineProperty(window, name, { configurable: true, writable: true, value }) }

let logged = 0
const consoleOut = createConsole((fd, text) => {
  logged += text.length
  if (logged < 20_000) send({ type: 'log', fd, text })
})
// timeStamp нужен React: он запомнил настоящий console и вызывает метод уже у подменённого.
define('console', { timeStamp() {}, ...consoleOut })

// В непрозрачном origin обращение к хранилищам бросает SecurityError.
class MemoryStorage {
  #items = new Map<string, string>()
  get length() { return this.#items.size }
  key(i: number) { return [...this.#items.keys()][i] ?? null }
  getItem(k: string) { return this.#items.get(String(k)) ?? null }
  setItem(k: string, v: string) { this.#items.set(String(k), String(v)) }
  removeItem(k: string) { this.#items.delete(String(k)) }
  clear() { this.#items.clear() }
}
define('localStorage', new MemoryStorage())
define('sessionStorage', new MemoryStorage())
define('fetch', () => { throw new Error('fetch в задачах недоступен: код выполняется без сети') })
for (const name of ['alert', 'confirm', 'prompt']) define(name, () => { throw new Error(`${name}() в просмотре недоступен`) })

// Бесконечный цикл остановит страницу вместе с сайтом, поэтому считаем время одной задачи event loop.
let since = 0
const channel = new MessageChannel()
channel.port1.onmessage = () => { since = 0 }
function guard(): void {
  const now = performance.now()
  if (!since) { since = now; channel.port2.postMessage(0); return }
  if (now - since > BUSY_LIMIT) throw new Error('Цикл или рекурсия не заканчивается. Выполнение остановлено.')
}
type Jsx = (...args: unknown[]) => unknown
function load(name: string): object {
  const m = requireModule(name)
  if (name !== 'react/jsx-runtime') return m
  // Компонент, который рисует сам себя, тоже не закончится.
  const { jsx, jsxs, ...rest } = m as { jsx: Jsx; jsxs: Jsx }
  const wrap = (f: Jsx): Jsx => (...args) => { guard(); return f(...args) }
  return { ...rest, jsx: wrap(jsx), jsxs: wrap(jsxs) }
}

window.addEventListener('error', e => { e.preventDefault(); fail(e.error ?? e.message) })
window.addEventListener('unhandledrejection', e => { e.preventDefault(); fail(e.reason) })

// Без allow-forms браузер может не прислать submit. Тогда отправляем его сами: наружу форма всё равно не уходит.
let submitted = false
window.addEventListener('submit', () => { submitted = true }, true)
window.addEventListener('submit', e => { e.preventDefault() })
const fireSubmit = (form: HTMLFormElement, submitter: HTMLElement | null) => {
  if (!form.noValidate && !submitter?.hasAttribute('formnovalidate') && !form.reportValidity()) return
  form.dispatchEvent(new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter }))
}
HTMLFormElement.prototype.requestSubmit = function (submitter) { fireSubmit(this, submitter ?? null) }
window.addEventListener('click', e => {
  const button = (e.target as Element | null)?.closest?.<HTMLButtonElement | HTMLInputElement>('button, input[type=submit], input[type=image]')
  const form = button?.form
  if (!form || !['submit', 'image'].includes(button.type) || button.disabled) return
  submitted = false
  setTimeout(() => { if (!submitted && !e.defaultPrevented && form.isConnected) fireSubmit(form, button) }, 0)
}, true)
window.addEventListener('keydown', e => {
  const el = e.target as HTMLInputElement
  if (e.key !== 'Enter' || el.localName !== 'input' || !el.form || el.form.querySelector('button:not([type]), [type=submit], [type=image]')) return
  const form = el.form
  submitted = false
  setTimeout(() => { if (!submitted && !e.defaultPrevented && form.isConnected) fireSubmit(form, null) }, 0)
}, true)
window.addEventListener('click', e => {
  const link = (e.target as Element | null)?.closest?.('a[href]')
  if (!link || e.defaultPrevented) return
  e.preventDefault()
  consoleOut.log(`Переход по ссылке ${link.getAttribute('href')} в просмотре отключён`)
})

class Root extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  override render() { return this.state.failed ? null : this.props.children }
}

function show(js: string) {
  const exports: Record<string, unknown> = {}
  // Номера строк ученика: HEAD = 1, см. Preview.tsx.
  const main = (0, eval)(`(function (require, exports, __guard) { "use strict";\n${js}\n})\n//# sourceURL=stackstep-main.js`) as (...a: unknown[]) => void
  main(load, exports, guard)
  const View = (exports.Preview ?? exports.default) as ComponentType | undefined
  if (!View) throw new Error('Добавьте export default: компонент для просмотра не найден')
  const el = document.getElementById('root')!
  createRoot(el, { onUncaughtError: fail, onCaughtError: fail }).render(createElement(Root, null, createElement(View)))
  new ResizeObserver(() => { send({ type: 'size', height: Math.ceil(document.documentElement.getBoundingClientRect().height) }) }).observe(document.documentElement)
}

window.addEventListener('message', e => {
  if (e.source !== parentWindow) return
  const m = e.data as ToSandbox
  if (m.type === 'ping') send({ type: 'pong' })
  else if (m.type === 'render') {
    try { show(m.js) } catch (err) { fail(err) }
  }
})
delete scope.opener
send({ type: 'ready' })
