// Собирается в одну строку (плагин js-prelude в vite.config.ts) и ставится перед кодом ученика в blob-воркере.
// eval запрещён CSP, поэтому код ученика должен быть частью скрипта.
import { createConsole, errorText, inspect } from './console'
import { isDeepStrictEqual } from './deep-equal'
import { OutputBuffer } from '../output'
import { lockDown } from '../sandbox'

const scope = globalThis as unknown as Record<string, unknown>
const post = self.postMessage.bind(self) as (m: unknown) => void
const real = {
  setTimeout: self.setTimeout.bind(self), clearTimeout: self.clearTimeout.bind(self), setInterval: self.setInterval.bind(self),
}
const out = new OutputBuffer((fd, text) => { post({ type: 'out', fd, text }) }, 512 * 1024)
const write = (fd: 1 | 2, text: string) => { out.write(fd, text) }
const active = new Set<number>()
const exitSignal = Symbol('exit')
let finished = false

function finish(exitCode: number) {
  if (finished) return
  finished = true
  out.flush()
  post({ type: 'done', exitCode })
}
function crash(e: unknown) {
  if (e === exitSignal || finished) return
  write(2, errorText(e))
  finish(1)
}

type Fn = (...args: unknown[]) => void
const need = (fn: unknown): Fn => {
  if (typeof fn !== 'function') throw new TypeError(`The "callback" argument must be of type function. Received ${inspect(fn)}`)
  return fn as Fn
}
// Node считает задержку 0 равной 1 мс и ждёт все таймеры перед выходом.
const delay = (ms: unknown) => { const n = Number(ms); return n >= 1 && n <= 2147483647 ? n : 1 }
const once = (fn: unknown, ms: number, args: unknown[]) => {
  const f = need(fn)
  const id: number = real.setTimeout(() => { active.delete(id); f(...args) }, ms) as unknown as number
  active.add(id)
  return id
}
scope.setTimeout = (fn: unknown, ms?: unknown, ...args: unknown[]) => once(fn, delay(ms), args)
scope.setImmediate = (fn: unknown, ...args: unknown[]) => once(fn, 0, args)
scope.setInterval = (fn: unknown, ms?: unknown, ...args: unknown[]) => {
  const f = need(fn)
  const id = real.setInterval(() => { f(...args) }, delay(ms)) as unknown as number
  active.add(id)
  return id
}
scope.clearTimeout = scope.clearInterval = scope.clearImmediate = (id?: number) => {
  if (id === undefined) return
  active.delete(id)
  real.clearTimeout(id)
}
scope.global = globalThis
scope.console = createConsole(write)
scope.process = {
  argv: ['node', 'main.js'], env: {}, platform: 'browser', exitCode: undefined,
  stdout: { write: (s: unknown) => { write(1, String(s)); return true } },
  stderr: { write: (s: unknown) => { write(2, String(s)); return true } },
  nextTick: (fn: unknown, ...args: unknown[]) => { const f = need(fn); queueMicrotask(() => { f(...args) }) },
  exit: (code = 0) => { finish(Number(code)); throw exitSignal },
}

self.addEventListener('error', e => { e.preventDefault(); crash(e.error ?? e.message) })
self.addEventListener('unhandledrejection', e => { e.preventDefault(); crash(e.reason) })
lockDown(globalThis)
// Иначе опечатка name молча даёт пустую строку вместо ReferenceError.
Reflect.deleteProperty(globalThis, 'name')

function installHarness() {
  Object.assign(scope, {
    assert: (ok: unknown, message?: string) => { if (!ok) throw new Error(message || 'условие не выполнено') },
    assertEqual: (actual: unknown, expected: unknown, message?: string) => {
      if (!isDeepStrictEqual(actual, expected)) {
        throw new Error(`${message ? message + ': ' : ''}получено ${inspect(actual)}, ожидалось ${inspect(expected)}`)
      }
    },
    test: async (name: string, fn: () => unknown) => {
      try {
        await fn()
        write(1, `##PASS ${name}\n`)
      } catch (e) {
        if (e !== exitSignal) write(1, `##FAIL ${name}: ${String((e as Error | undefined)?.message || e)}\n`)
      }
    },
  })
}

scope.__stackstep = (harness: boolean, main: () => Promise<void>) => {
  delete scope.__stackstep
  if (harness) installHarness()
  post({ type: 'start' })
  let settled = false
  main().then(() => { settled = true }, crash)
  // Node завершается, когда не осталось таймеров, даже если промис так и не разрешился.
  let idle = 0
  real.setInterval(() => {
    out.flush()
    idle = active.size ? 0 : idle + 1
    if (idle > (settled ? 1 : 25)) finish(Number((scope.process as { exitCode?: number } | undefined)?.exitCode ?? 0))
  }, 10)
}
