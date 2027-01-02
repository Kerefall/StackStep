// DOM для проверки: happy-dom, выложенный в глобальную область воркера. Импортировать раньше React.
import { GlobalWindow } from 'happy-dom'

type Scope = Record<string, unknown>
const scope = globalThis as unknown as Scope

/** Настоящие таймеры: ими ограничено время теста. */
export const real = {
  setTimeout: globalThis.setTimeout.bind(globalThis), clearTimeout: globalThis.clearTimeout.bind(globalThis),
}

export const problems: unknown[] = []
export const report = (e: unknown) => { problems.push(e) }

const win = new GlobalWindow({
  url: 'http://localhost/', width: 1024, height: 768,
  settings: {
    disableJavaScriptFileLoading: true, disableCSSFileLoading: true, disableIframePageLoading: true, handleDisabledFileLoadingAsSuccess: true,
  },
}) as unknown as Window & Scope

// Это есть в самой среде или подменяется ниже.
const KEEP = new Set(('globalThis console performance crypto queueMicrotask structuredClone atob btoa eval constructor self window ' +
  'setTimeout clearTimeout setInterval clearInterval setImmediate clearImmediate requestAnimationFrame cancelAnimationFrame ' +
  'fetch postMessage close stop open alert confirm prompt process Buffer global gc undefined NaN Infinity ' +
  'Array ArrayBuffer Atomics BigInt BigInt64Array BigUint64Array Boolean DataView Date Error EvalError Float16Array Float32Array Float64Array ' +
  'Function Int16Array Int32Array Int8Array Intl Iterator JSON Map Math Number Object Promise Proxy RangeError ReferenceError Reflect RegExp ' +
  'Set SharedArrayBuffer String Symbol SyntaxError TypeError URIError Uint16Array Uint32Array Uint8Array Uint8ClampedArray WeakMap WeakRef WeakSet ' +
  'AggregateError FinalizationRegistry WebAssembly decodeURI decodeURIComponent encodeURI encodeURIComponent escape unescape isFinite isNaN ' +
  'parseFloat parseInt name').split(' '))

const define = (target: object, name: string, value: unknown) => {
  Object.defineProperty(target, name, { configurable: true, writable: true, enumerable: false, value })
}

for (let o: object | null = win; o && o !== Object.prototype; o = Object.getPrototypeOf(o) as object | null) {
  for (const name of Object.getOwnPropertyNames(o)) {
    if (KEEP.has(name)) continue
    KEEP.add(name)
    if (/^[A-Z]/.test(name)) { define(globalThis, name, win[name]); continue }
    const d = Object.getOwnPropertyDescriptor(o, name)!
    if (typeof d.value === 'function') define(globalThis, name, (d.value as (...a: unknown[]) => unknown).bind(win))
    else {
      Object.defineProperty(globalThis, name, {
        configurable: true, enumerable: false, get: () => win[name], set: (v: unknown) => { win[name] = v },
      })
    }
  }
}

const both = (name: string, value: unknown) => { define(globalThis, name, value); define(win, name, value) }
define(globalThis, 'window', win)
define(globalThis, 'self', win)
both('reportError', report)
const noNetwork = () => { throw new Error('fetch в задачах недоступен: код выполняется без сети') }
export const setFetch = (f: unknown) => { both('fetch', f ?? noNetwork) }
setFetch(undefined)
for (const name of ['alert', 'confirm', 'prompt', 'open']) {
  both(name, () => { throw new Error(`${name}() в задачах недоступен`) })
}
// По нему React включает дорожки в профилировщике: здесь они не нужны.
;(console as unknown as Scope).timeStamp = undefined
scope.IS_REACT_ACT_ENVIRONMENT = true

// Часы задач виртуальные: таймер срабатывает по порядку своих задержек, а не по скорости машины.
// Время идёт, пока проверка ждёт (sleep, waitFor), либо когда все заняты только ожиданием таймера.
type Fn = (...args: unknown[]) => void
interface Timer { due: number; run: () => void; every?: number }
const timers = new Map<number, Timer>()
const guarded = (f: Fn, args: unknown[]) => { try { f(...args) } catch (e) { report(e) } }
const epoch = Date.now()
let now = 0
let lastId = 0

const immediate = (globalThis as { setImmediate?: (f: () => void) => void }).setImmediate
const Channel = globalThis.MessageChannel
const tasks: (() => void)[] = []
let channel: MessageChannel | undefined
/** Настоящий проход event loop. Не setTimeout: браузер растягивает вложенные до 4 мс. */
export const turn = () => new Promise<void>(ok => {
  if (immediate) { immediate(ok); return }
  if (!channel) {
    channel = new Channel()
    channel.port1.onmessage = () => { tasks.shift()?.() }
  }
  tasks.push(ok)
  channel.port2.postMessage(0)
})

/** Столько проходов подряд без действий проверки значат, что все ждут таймер. Счёт проходов, а не миллисекунд. */
const IDLE = 50
let activity = 0
let waiters = 0
let idling = false

export const clockNow = () => now
export const touch = () => { activity++ }
/** Пока проверка сама двигает время, фоновый ход часов стоит. */
export async function driveClock<T>(work: () => Promise<T>): Promise<T> {
  waiters++
  try { return await work() } finally { waiters--; activity++ }
}

/** Выполняет ближайший таймер со сроком не позже limit. Если такого нет, переводит часы на limit. */
export function tick(limit: number): void {
  let id: number | undefined, next: Timer | undefined
  for (const [i, t] of timers) if (t.due <= limit && (!next || t.due < next.due)) { id = i; next = t }
  if (!next) { if (limit !== Infinity) now = Math.max(now, limit); return }
  now = Math.max(now, next.due)
  // В конец списка: при равных сроках таймеры идут в порядке постановки.
  timers.delete(id!)
  if (next.every !== undefined) { next.due += next.every; timers.set(id!, next) }
  next.run()
}
export const hasTimer = (limit: number) => [...timers.values()].some(t => t.due <= limit)

async function runIdle() {
  if (idling) return
  idling = true
  let idle = 0, seen = activity
  while (timers.size) {
    await turn()
    if (waiters || activity !== seen) { seen = activity; idle = 0 } else if (++idle >= IDLE) { idle = 0; tick(Infinity) }
  }
  idling = false
}

function add(f: Fn, ms: number | undefined, args: unknown[], repeat: boolean): number {
  const delay = Math.max(repeat ? 1 : 0, Number(ms) || 0)
  timers.set(++lastId, { due: now + delay, run: () => { guarded(f, args) }, every: repeat ? delay : undefined })
  void runIdle()
  return lastId
}

/** Вызывать после загрузки React: планировщику нужны настоящие таймеры. */
export function wrapTimers() {
  both('setTimeout', (f: Fn, ms?: number, ...args: unknown[]) => add(f, ms, args, false))
  both('setInterval', (f: Fn, ms?: number, ...args: unknown[]) => add(f, ms, args, true))
  const clear = (id?: number) => { if (id != null) timers.delete(Number(id)) }
  both('clearTimeout', clear)
  both('clearInterval', clear)
  both('requestAnimationFrame', (f: Fn) => add(() => { f(now) }, 16, [], false))
  both('cancelAnimationFrame', clear)
  Date.now = () => epoch + now
  Object.defineProperty(performance, 'now', { configurable: true, writable: true, value: () => now })
}

export function resetEnv() {
  timers.clear()
  win.localStorage.clear()
  win.sessionStorage.clear()
  document.body.replaceChildren()
  document.head.replaceChildren()
  setFetch(undefined)
}
