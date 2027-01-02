// Помощники тестов. Описание для авторов: tools/checkers/README.md, раздел React.
import { clockNow, driveClock, hasTimer, problems, real, report, resetEnv, setFetch, tick, touch, turn, wrapTimers } from './env.ts'
import { act as reactAct, createElement, Fragment, type ComponentType, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { createConsole, errorText, inspect } from '../../js/console.ts'
import { isDeepStrictEqual } from '../../js/deep-equal.ts'
import { htmlOf, isDisabled, queriesFor } from './queries.ts'
import { requireModule } from './modules.ts'

const TEST_TIMEOUT = 3000
const scope = globalThis as unknown as Record<string, unknown>

type Wrapper = ComponentType<{ children: ReactNode }>
const roots: { root: Root; container: Element }[] = []
let errors: string[] = []

const oneLine = (s: string) => s.replace(/\s*\n\s*/g, ' ').trim()
const messageOf = (e: unknown): string => {
  const own = e as { message?: unknown } | null | undefined
  const text = oneLine(own && typeof own === 'object' && own.message ? String(own.message) : String(e))
  return e instanceof Error && e.name !== 'Error' ? `${e.name}: ${text}` : text
}
/** Ошибку рендера или обработчика бросает то действие, которое её вызвало. */
function raise() {
  if (problems.length) throw problems.splice(0)[0]
}

/** Завершение последнего синхронного act: компонент с use() дорисовывается только после него. */
let settling: Promise<unknown> = Promise.resolve()

/** Сколько act сейчас открыто: вложенные друг в друга React не поддерживает. */
let depth = 0

function act(fn: () => unknown): Promise<unknown> {
  let async = false
  let r: unknown
  depth++
  touch()
  try {
    r = reactAct((() => {
      const v = fn()
      async = typeof (v as Promise<unknown> | undefined)?.then === 'function'
      return v
    }) as () => Promise<void>)
  } catch (e) {
    depth--
    throw e
  }
  const done = Promise.resolve(r)
  if (async) return done.finally(() => { depth-- }).then(v => { raise(); return v })
  depth--
  settling = done
  raise()
  return done
}
/** Действие и всё, что оно вызовет: обработчик, эффекты, микрозадачи. */
async function during(fn: () => unknown): Promise<void> {
  await settling
  await act(async () => { await fn() })
}
/** Двигает часы до end: по одному таймеру за act, чтобы React успевал применить обновления между ними. */
const advance = (end: number) => driveClock(async () => {
  do await during(async () => { tick(end); await turn() }); while (hasTimer(end) || clockNow() < end)
})
const sleep = async (ms = 0) => {
  // Вызов из кода под тестом (обработчик, эффект, заглушка запроса): это обычная задержка без своего act.
  if (depth) return new Promise<void>(ok => { setTimeout(ok, ms) })
  await advance(clockNow() + Math.max(0, Number(ms) || 0))
}

async function waitFor(fn: () => unknown, { timeout = 1000 }: { timeout?: number } = {}): Promise<unknown> {
  const end = clockNow() + timeout
  for (;;) {
    let error: unknown
    try {
      const v = await fn()
      if (v !== false) return v
      error = new Error('условие не выполнилось')
    } catch (e) { error = e }
    if (clockNow() >= end) throw new Error(`${messageOf(error)} (ждали ${timeout} мс)`)
    await advance(Math.min(end, clockNow() + 5))
  }
}

function mount(container: Element) {
  const root = createRoot(container, { onUncaughtError: report, onCaughtError: () => undefined })
  roots.push({ root, container })
  return root
}
const wrap = (el: ReactNode, W?: Wrapper) => W ? createElement(W, null, el) : el

function render(el: ReactNode, { wrapper }: { wrapper?: Wrapper } = {}) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = mount(container)
  const rerender = (next: ReactNode) => { act(() => { root.render(wrap(next, wrapper)) }) }
  rerender(el)
  return { container, rerender, unmount: () => { act(() => { root.unmount() }) }, ...queriesFor(() => container, waitFor) }
}

function renderHook(cb: (props: unknown) => unknown, { initialProps, wrapper }: { initialProps?: unknown; wrapper?: Wrapper } = {}) {
  const result: { current: unknown } = { current: undefined }
  const Probe = ({ props }: { props: unknown }) => { result.current = cb(props); return null }
  const r = render(createElement(Probe, { props: initialProps }), { wrapper })
  return { result, rerender: (props: unknown) => { r.rerender(createElement(Probe, { props })) }, unmount: r.unmount }
}

// ---- Действия пользователя ----

function need(el: unknown, what: string): HTMLElement {
  if (!(el instanceof Element)) throw new Error(`${what}: нужен элемент, получено ${inspect(el)}. Возможно, забыли await перед findBy`)
  if (!el.isConnected) throw new Error(`${what}: элемента уже нет на странице`)
  return el as HTMLElement
}
const mouse = (type: string, init: object = {}) =>
  new MouseEvent(type, { bubbles: !/enter|leave/.test(type), cancelable: true, composed: true, button: 0, ...init })
const pointer = (type: string) => typeof PointerEvent === 'function'
  ? new PointerEvent(type, { bubbles: true, cancelable: true, composed: true, button: 0, pointerType: 'mouse', isPrimary: true }) : mouse(type)

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex], [contenteditable]'
const canFocus = (el: Element) => el.matches(FOCUSABLE) && !isDisabled(el) && (el as HTMLInputElement).type !== 'hidden'

function press1(el: HTMLElement, detail: number) {
  if (isDisabled(el)) return
  el.dispatchEvent(pointer('pointerdown'))
  if (el.dispatchEvent(mouse('mousedown', { detail }))) {
    const target = el.closest(FOCUSABLE)
    if (target && canFocus(target)) (target as HTMLElement).focus()
    else if (!el.closest('label')) (document.activeElement as HTMLElement | null)?.blur?.()
  }
  el.dispatchEvent(pointer('pointerup'))
  el.dispatchEvent(mouse('mouseup', { detail }))
  el.dispatchEvent(mouse('click', { detail }))
}
const click = (el: unknown) => { const e = need(el, 'click'); return during(() => { press1(e, 1) }) }
const dblClick = async (el: unknown) => {
  const e = need(el, 'dblClick')
  await during(() => { press1(e, 1) })
  await during(() => { press1(e, 2); if (!isDisabled(e)) e.dispatchEvent(mouse('dblclick', { detail: 2 })) })
}
const hover = (el: unknown) => {
  const e = need(el, 'hover')
  return during(() => { for (const t of ['pointerover', 'pointerenter', 'mouseover', 'mouseenter', 'mousemove']) e.dispatchEvent(t.startsWith('p') ? pointer(t) : mouse(t)) })
}
const unhover = (el: unknown) => {
  const e = need(el, 'unhover')
  return during(() => { for (const t of ['pointerout', 'pointerleave', 'mouseout', 'mouseleave']) e.dispatchEvent(t.startsWith('p') ? pointer(t) : mouse(t, { relatedTarget: document.body })) })
}

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
/** Мимо сеттера, который React ставит на элемент: иначе он не увидит изменения. */
function setValue(el: Field, value: string) {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el) as object, 'value')!.set!.call(el, value)
}
function input(el: Field, value: string, inputType: string, data: string | null) {
  setValue(el, value)
  el.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: false, composed: true, inputType, data }))
}
const KEYS: Record<string, string> = { Enter: 'Enter', Backspace: 'Backspace', Escape: 'Escape', Tab: 'Tab' }
const isText = (el: Element): el is HTMLInputElement | HTMLTextAreaElement =>
  el.localName === 'textarea' || (el.localName === 'input' && !/^(checkbox|radio|button|submit|reset|file|range|color|image|hidden)$/.test((el as HTMLInputElement).type))

function key(el: HTMLElement, k: string, raw?: { text: string }, mods: object = {}) {
  const init = { key: k, code: k === ' ' ? 'Space' : /^[a-z]$/i.test(k) ? `Key${k.toUpperCase()}` : k, bubbles: true, cancelable: true, composed: true, ...mods }
  const go = el.dispatchEvent(new KeyboardEvent('keydown', init))
  const target = (document.activeElement ?? el) as HTMLElement
  if (go && Object.keys(mods).length === 0) {
    const editable = isText(el) && !el.readOnly && !isDisabled(el)
    if (k === 'Tab') {
      const list = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(e => canFocus(e) && e.tabIndex >= 0)
      const next = list[list.indexOf(el) + 1]
      if (next) next.focus()
      else el.blur()
    } else if (k === 'Enter' && el.localName === 'input') {
      const form = (el as HTMLInputElement).form
      const button = form?.querySelector<HTMLElement>('button:not([type]), button[type=submit], input[type=submit]')
      if (button) { if (!isDisabled(button)) button.dispatchEvent(mouse('click')) } else form?.requestSubmit()
    } else if ((k === 'Enter' || k === ' ') && el.matches('button, a[href], summary')) {
      if (!isDisabled(el)) el.dispatchEvent(mouse('click'))
    } else if (k === ' ' && el.matches('input[type=checkbox], input[type=radio]')) {
      el.dispatchEvent(mouse('click'))
    } else if (editable) {
      const now = raw?.text ?? el.value
      const add = k === 'Enter' ? '\n' : [...k].length === 1 ? k : ''
      const max = el.maxLength
      let next = now
      if (k === 'Backspace') next = [...now].slice(0, -1).join('')
      else if (add && !(max >= 0 && now.length >= max)) next = now + add
      if (next !== now) {
        input(el, next, k === 'Backspace' ? 'deleteContentBackward' : 'insertText', add || null)
        // «1.» в поле number даёт пустое value: помним набранное, чтобы получилось «1.5».
        if (raw) raw.text = el.type === 'number' ? next : el.value
      }
    }
  }
  ;(k === 'Tab' ? (document.activeElement ?? target) : el).dispatchEvent(new KeyboardEvent('keyup', init))
}

async function type(el: unknown, text: string) {
  const e = need(el, 'type')
  if (isDisabled(e)) return
  if (document.activeElement !== e) await during(() => { press1(e, 1) })
  const raw = { text: isText(e) ? e.value : '' }
  for (const [part, name] of String(text).matchAll(/\{(Enter|Backspace|Escape|Tab)\}|[\s\S]/gu)) {
    await during(() => {
      const active = document.activeElement as HTMLElement | null
      const now = active && active !== document.body ? active : e
      // Обработчик мог сам изменить значение поля.
      if (isText(now) && (now.type !== 'number' || (now.value !== '' && Number(now.value) !== Number(raw.text)))) raw.text = now.value
      key(now, name ? KEYS[name]! : part, raw)
    })
  }
}
const clear = (el: unknown) => {
  const e = need(el, 'clear')
  if (!isText(e)) throw new Error('clear: нужно текстовое поле')
  return during(() => { if (isDisabled(e) || e.readOnly) return; e.focus(); if (e.value !== '') input(e, '', 'deleteContentBackward', null) })
}
const press = (el: unknown, k: string, mods?: object) => {
  const e = need(el, 'press')
  return during(() => { if (canFocus(e) && document.activeElement !== e) e.focus(); key(e, k, undefined, mods) })
}
const selectOption = (el: unknown, value: unknown) => {
  const e = need(el, 'selectOption') as HTMLSelectElement
  if (e.localName !== 'select') throw new Error('selectOption: нужен элемент select')
  const wanted = (Array.isArray(value) ? value : [value]).map(String)
  const options = [...e.options]
  const found = wanted.map(w => {
    const o = options.find(x => x.value === w) ?? options.find(x => x.textContent?.trim() === w)
    if (!o) throw new Error(`selectOption: нет варианта «${w}». Есть: ${options.map(x => x.value).join(', ')}`)
    return o
  })
  return during(() => {
    if (isDisabled(e)) return
    e.focus()
    if (e.multiple) for (const o of options) o.selected = found.includes(o)
    else setValue(e, found[0]!.value)
    for (const t of ['input', 'change']) e.dispatchEvent(new Event(t, { bubbles: true }))
  })
}
const submit = (el: unknown) => {
  const e = need(el, 'submit')
  const form = e.closest('form')
  if (!form) throw new Error('submit: элемент не внутри form')
  return during(() => { form.requestSubmit() })
}
const focus = (el: unknown) => { const e = need(el, 'focus'); act(() => { e.focus() }) }
const blur = (el: unknown) => { const e = need(el, 'blur'); act(() => { e.blur() }) }

const EVENTS: [RegExp, string][] = [
  [/^(click|dblclick|mouse|contextmenu)/, 'MouseEvent'], [/^pointer/, 'PointerEvent'], [/^key/, 'KeyboardEvent'], [/^(focus|blur)/, 'FocusEvent'],
  [/^(input|beforeinput)$/, 'InputEvent'], [/^wheel$/, 'WheelEvent'], [/^(drag|drop)/, 'DragEvent'],
]
function fireEvent(el: EventTarget, name: string, init: Record<string, unknown> & { target?: Record<string, unknown> } = {}) {
  const { target, ...rest } = init
  if (target) for (const [k, v] of Object.entries(target)) {
    if (k === 'value') setValue(el as Field, String(v))
    else (el as unknown as Record<string, unknown>)[k] = v
  }
  const Class = (scope[EVENTS.find(([re]) => re.test(name))?.[1] ?? 'Event'] ?? Event) as typeof Event
  const event = new Class(name, { bubbles: !/^(focus|blur|mouseenter|mouseleave|load|error|scroll)$/.test(name), cancelable: true, ...rest })
  for (const k of ['dataTransfer', 'clipboardData']) if (k in rest) Object.defineProperty(event, k, { value: rest[k] })
  act(() => { el.dispatchEvent(event) })
}

// ---- Моки и наблюдение ----

function mockFn(impl?: (...args: unknown[]) => unknown) {
  const calls: unknown[][] = []
  return Object.assign(function (this: unknown, ...args: unknown[]) { calls.push(args); return impl?.apply(this, args) }, { calls })
}

type Route = unknown
function mockFetch(routes: Record<string, Route>) {
  const f = mockFn(async (target: unknown, init?: unknown) => {
    const options = (init ?? {}) as RequestInit
    const url = typeof target === 'string' ? target : (target as { url?: string }).url ?? String(target)
    const method = (options.method ?? 'GET').toUpperCase()
    const path = url.replace(/^http:\/\/localhost(?=\/)/, '')
    const bare = path.split('?')[0]!
    const k = [`${method} ${path}`, `${method} ${bare}`, ...(method === 'GET' ? [path, bare] : [])].find(x => Object.hasOwn(routes, x))
    await new Promise<void>(ok => { setTimeout(ok, 0) })
    if (options.signal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError')
    if (k === undefined) throw new TypeError(`mockFetch: нет ответа для ${method} ${path}`)
    let r = routes[k]
    if (typeof r === 'function') {
      r = await Promise.race([(r as (u: string, i: RequestInit) => unknown)(url, options), new Promise((_, no) => {
        options.signal?.addEventListener('abort', () => { no(new DOMException('The operation was aborted.', 'AbortError')) })
      })])
    }
    if (r instanceof Response) return r
    const full = r as { status?: unknown; body?: unknown } | null
    const custom = full !== null && typeof full === 'object' && typeof full.status === 'number' && Object.keys(full).every(x => x === 'status' || x === 'body')
    const status = custom ? full.status as number : 200, body = custom ? full.body : r
    const text = body === undefined ? '' : typeof body === 'string' && custom ? body : JSON.stringify(body)
    const reply = {
      ok: status >= 200 && status < 300, status, statusText: '', url, redirected: false, type: 'basic', headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => JSON.parse(text) as unknown, text: async () => text, clone: () => reply,
    }
    return reply
  })
  setFetch(f)
  return f
}

function renderCount(C: (props: object) => ReactNode) {
  let n = 0
  const inner = (C as unknown as { type?: typeof C; $$typeof?: symbol })
  const base = typeof C === 'function' ? C : inner.type
  if (typeof base !== 'function') throw new Error('renderCount: нужен компонент-функция')
  const Counted = (props: object) => { n++; return base(props) }
  return [typeof C === 'function' ? Counted : { ...(C as object), type: Counted }, () => n]
}

const isNode = (v: unknown): v is Element => typeof v === 'object' && v !== null && 'nodeType' in v
const brief = (v: unknown) => isNode(v) ? `<${v.nodeName.toLowerCase()}>` : oneLine(inspect(v, { depth: 4, breakLength: Infinity }))
const assert = (ok: unknown, message?: string) => { if (!ok) throw new Error(message || 'условие не выполнено') }
const assertEqual = (actual: unknown, expected: unknown, message?: string) => {
  const same = isNode(actual) || isNode(expected) ? actual === expected : isDeepStrictEqual(actual, expected)
  if (!same) throw new Error(`${message ? message + ': ' : ''}получено ${brief(actual)}, ожидалось ${brief(expected)}`)
}

export function start(post: (m: unknown) => void) {
  let used = 0
  const write = (fd: 1 | 2, text: string) => { if (used <= 512 * 1024) { used += text.length; post({ type: 'out', fd, text }) } }
  const base = createConsole((_, text) => { write(1, text) })
  const format = (args: unknown[]) => {
    let text = ''
    createConsole((_, t) => { text += t }).log(...args)
    return text.trimEnd()
  }
  scope.console = {
    ...base,
    error: (...args: unknown[]) => {
      const text = format(args)
      errors.push(text)
      // У предупреждений React дальше идёт длинный список компонентов.
      write(1, `${text.split(/\n\s+at |\n\n/)[0]}\n`)
    },
  }
  ;(scope.window as Record<string, unknown>).console = scope.console

  async function cleanup() {
    await settling
    for (const { root } of roots.splice(0)) try { await reactAct(async () => { root.unmount() }) } catch (e) { report(e) }
    resetEnv()
  }

  const test = async (name: string, fn: () => unknown) => {
    let failure: unknown, failed = false
    errors = []
    problems.length = 0
    try {
      let timer: ReturnType<typeof setTimeout> | undefined
      const limit = new Promise((_, no) => { timer = real.setTimeout(() => { no(new Error(`тест не завершился за ${TEST_TIMEOUT / 1000} секунды`)) }, TEST_TIMEOUT) })
      try { await Promise.race([(async () => { await fn() })(), limit]) } finally { real.clearTimeout(timer) }
    } catch (e) { failure = e; failed = true }
    await cleanup()
    if (!failed && problems.length) { failure = problems[0]; failed = true }
    problems.length = 0
    write(1, failed ? `##FAIL ${name}: ${messageOf(failure)}${where(failure)}\n` : `##PASS ${name}\n`)
  }
  // Кадр стека нужен странице, чтобы назвать строку ученика. Разбирает index.ts.
  const where = (e: unknown) => {
    const frame = e instanceof Error && /(?:blob:[^\s)]*?|stackstep-main\.js):\d+:\d+/.exec(String(e.stack))?.[0]
    return frame ? ` ⟦${frame}⟧` : ''
  }

  const helpers = {
    test, assert, assertEqual, render, renderHook, screen: queriesFor(() => document.body, waitFor),
    within: (el: unknown) => { const e = need(el, 'within'); return queriesFor(() => e, waitFor) },
    click, dblClick, hover, unhover, type, clear, selectOption, press, submit, focus, blur, fireEvent, waitFor, sleep, act,
    mockFn, mockFetch, renderCount, consoleErrors: () => [...errors],
  }

  let finished = false
  const finish = (exitCode: number) => {
    if (finished) return
    finished = true
    post({ type: 'done', exitCode })
  }
  const crash = (e: unknown) => {
    if (!finished) { write(2, errorText(e)); finish(1) }
  }

  wrapTimers()
  scope.__stackstep = (checking: boolean, main: (require: unknown, exports: Record<string, unknown>, helpers: unknown) => Promise<void>) => {
    delete scope.__stackstep
    post({ type: 'start' })
    const exports: Record<string, unknown> = {}
    const play = async () => {
      await main(requireModule, exports, helpers)
      if (checking) return
      const View = (exports.Preview ?? exports.default) as ComponentType | undefined
      if (!View) throw new Error('В модуле нет export default: нечего показывать')
      const { container } = render(createElement(Fragment, null, createElement(View)))
      await sleep(300)
      if (!used) write(1, `${htmlOf(container, 2000)}\n`)
      await cleanup()
      raise()
    }
    play().then(() => { finish(0) }, crash)
  }
  return { unhandled: report }
}
