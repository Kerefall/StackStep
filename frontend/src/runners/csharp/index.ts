import { judge } from '../judge'
import { Cancelled, RunnerUnavailable, type Outcome, type ProgramResult, type Runner, type RunOptions } from '../types'
import { OUTPUT_LIMIT, RUN_TIMEOUT } from '../worker-host'
import type { CSharpMessage, CSharpRequest } from './csharp.worker'
import { explainCSharp, explainCSharpBuild } from './explain'

const COMPILE_TIMEOUT = 60_000

let worker: Worker | null = null
let busy: Promise<unknown> = Promise.resolve()

/** Воркер один, и программа в нём одна: задания идут строго по очереди. */
function inTurn<T>(fn: () => Promise<T>): Promise<T> {
  const turn = busy.then(fn)
  busy = turn.catch(() => undefined)
  return turn
}

const send = (w: Worker, m: CSharpRequest) => { w.postMessage(m) }

/** Отправляет задание. Обработчик завершает его через done, а kill заменяет воркер новым. */
function request<T>(
  message: CSharpRequest, { signal, onStatus }: RunOptions,
  handle: (m: CSharpMessage, done: (value: T) => void, kill: () => void, limit: (ms: number, onTimeout: () => void) => void) => void,
  timeout?: { ms: number; value: T },
): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) { reject(new Cancelled()); return }
    const w = worker ??= new Worker(new URL('./csharp.worker.ts', import.meta.url), { type: 'module' })
    let timer: ReturnType<typeof setTimeout> | undefined
    const cleanup = () => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      w.onmessage = w.onerror = null
    }
    const drop = () => { w.terminate(); if (worker === w) worker = null }
    const kill = () => {
      drop()
      // Новый воркер готовится заранее: файлы уже в кэше браузера.
      worker = new Worker(new URL('./csharp.worker.ts', import.meta.url), { type: 'module' })
      send(worker, { type: 'warm' })
    }
    const onAbort = () => { cleanup(); kill(); reject(new Cancelled()) }
    const limit = (ms: number, onTimeout: () => void) => { clearTimeout(timer); timer = setTimeout(onTimeout, ms) }
    w.onerror = e => { e.preventDefault(); cleanup(); drop(); reject(new RunnerUnavailable('Среда C# не запустилась.')) }
    w.onmessage = ({ data }: MessageEvent<CSharpMessage>) => {
      if (data.type === 'download') onStatus?.({ phase: 'download', loaded: data.loaded, total: data.total })
      else if (data.type === 'prepare') onStatus?.({ phase: 'prepare' })
      else if (data.type === 'unavailable') { cleanup(); drop(); reject(new RunnerUnavailable(data.message)) }
      else handle(data, value => { cleanup(); resolve(value) }, kill, limit)
    }
    if (timeout) limit(timeout.ms, () => { cleanup(); kill(); resolve(timeout.value) })
    signal?.addEventListener('abort', onAbort)
    send(w, message)
  })
}

const load = (opts: RunOptions) => request<void>({ type: 'load' }, opts, (m, done) => { if (m.type === 'ready') done() })

/** Возвращает ошибки компиляции, null при таймауте. */
function compile(code: string, harness: string | null, opts: RunOptions): Promise<string | null> {
  opts.onStatus?.({ phase: 'compile' })
  return request<string | null>({ type: 'compile', code, harness }, opts,
    (m, done) => { if (m.type === 'compiled') done(m.errors) },
    { ms: COMPILE_TIMEOUT, value: null })
}

function execute(stdin: string, opts: RunOptions): Promise<ProgramResult> {
  let stdout = '', stderr = '', size = 0, startedAt = 0
  return request<ProgramResult>({ type: 'run', stdin }, opts, (m, done, kill, limit) => {
    const finish = (outcome: Outcome, exitCode: number, crashed = outcome !== 'exit') => {
      if (crashed) kill()
      done({ outcome, exitCode, stdout, stderr, ms: performance.now() - startedAt })
    }
    if (m.type === 'start') {
      startedAt = performance.now()
      limit(RUN_TIMEOUT, () => { finish('timeout', -1) })
    } else if (m.type === 'out') {
      const text = m.text.slice(0, OUTPUT_LIMIT - size)
      size += text.length
      if (m.fd === 1) stdout += text
      else stderr += text
      if (size >= OUTPUT_LIMIT) finish('output-limit', -1)
    } else if (m.type === 'done') finish(m.outcome ?? 'exit', m.exitCode)
    else if (m.type === 'crashed') finish(m.outcome, 1, true)
  })
}

export const runner: Runner = {
  load: (opts = {}) => inTurn(async () => {
    const fresh = !worker
    await load(opts)
    if (fresh && worker) send(worker, { type: 'warm' })
  }),
  run: (req, opts = {}) => inTurn(() => judge(req, opts, async harness => {
    await load(opts)
    const errors = await compile(req.code, harness ?? null, opts)
    if (errors === null) return { kind: 'compile', title: 'Компиляция заняла слишком много времени', text: 'Попробуйте ещё раз.' }
    if (errors) return explainCSharpBuild(errors)
    return async stdin => {
      const result = await execute(stdin, opts)
      return { result, problem: explainCSharp(result) }
    }
  })),
}
