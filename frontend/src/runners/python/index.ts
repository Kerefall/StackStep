import { judge } from '../judge'
import { Cancelled, RunnerUnavailable, type ProgramResult, type Runner, type RunOptions } from '../types'
import { hostProgram } from '../worker-host'
import { loadRuntime } from './assets'
import { explainPython } from './explain'
import type { PythonRequest } from './python.worker'

interface Loaded { base: string; wasm: WebAssembly.Module; stdlib: Uint8Array<ArrayBuffer> }

let loading: Promise<Loaded> | null = null
let progress: [number, number] = [0, 0]
const listeners = new Set<(loaded: number, total: number) => void>()
/** Интерпретатор, который уже запущен и ждёт программу. */
let spare: Worker | null = null

const send = (w: Worker, m: PythonRequest) => { w.postMessage(m) }

async function download(): Promise<Loaded> {
  const { base, files } = await loadRuntime('python', (...p) => { progress = p; for (const l of listeners) l(...p) })
  return { base, wasm: await WebAssembly.compile(files.get('pyodide.asm.wasm')!), stdlib: files.get('python_stdlib.zip')! }
}

/** Загрузка общая для всех вызовов и при отмене одного из них продолжается. */
async function ensure({ signal, onStatus }: RunOptions): Promise<Loaded> {
  if (signal?.aborted) throw new Cancelled()
  const report = (loaded: number, total: number) => { onStatus?.({ phase: 'download', loaded, total }) }
  let onAbort: (() => void) | undefined
  const fresh = !loading
  loading ??= download()
  listeners.add(report)
  if (!fresh && progress[0] < progress[1]) report(...progress)
  try {
    return await Promise.race([loading, new Promise<never>((_, reject) => {
      onAbort = () => { reject(new Cancelled()) }
      signal?.addEventListener('abort', onAbort)
    })])
  } catch (e) {
    if (e instanceof Cancelled) throw e
    loading = null
    throw new RunnerUnavailable(`Не удалось загрузить Python (${(e as Error).message}). Проверьте соединение и попробуйте ещё раз.`)
  } finally {
    listeners.delete(report)
    if (onAbort) signal?.removeEventListener('abort', onAbort)
  }
}

function boot(loaded: Loaded): Worker {
  const worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' })
  send(worker, { type: 'boot', ...loaded })
  return worker
}

async function execute(loaded: Loaded, code: string, harness: string | null, stdin: string, signal?: AbortSignal): Promise<ProgramResult> {
  const worker = spare ?? boot(loaded)
  spare = null
  const done = hostProgram(worker, { signal, start: w => { send(w, { type: 'run', code, harness, stdin }) } })
  spare = boot(loaded)
  return done
}

export const runner: Runner = {
  async load(opts = {}) {
    const loaded = await ensure(opts)
    spare ??= boot(loaded)
  },
  run: (req, opts = {}) => judge(req, opts, async harness => {
    const loaded = await ensure(opts)
    opts.onStatus?.({ phase: 'prepare' })
    return async stdin => {
      const result = await execute(loaded, req.code, harness ?? null, stdin, opts.signal)
      return { result, problem: explainPython(result) }
    }
  }),
}
