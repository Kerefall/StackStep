import { explainGoBuild, explainGoRun } from '../explain'
import { judge } from '../judge'
import { Cancelled, RunnerUnavailable, type ProgramResult, type Runner, type RunOptions } from '../types'
import { hostProgram } from '../worker-host'
import type { SourceFile } from './build'
import type { ToolchainMessage } from './toolchain.worker'

const COMPILE_TIMEOUT = 60_000

interface Program { module: WebAssembly.Module; wasmExec: string }
type GoBuild = { ok: true; program: Program } | { ok: false; output: string; timeout?: boolean }

let toolchain: Worker | null = null
let busy: Promise<unknown> = Promise.resolve()
const built = new Map<string, Program>()

function inTurn<T>(fn: () => Promise<T>): Promise<T> {
  const turn = busy.then(fn)
  busy = turn.catch(() => undefined)
  return turn
}

async function build(files: SourceFile[], opts: RunOptions): Promise<GoBuild> {
  const key = JSON.stringify(files)
  const hit = built.get(key)
  if (hit) return { ok: true, program: hit }
  const result = await inTurn(() => request(files, opts)) as GoBuild
  if (result.ok) {
    built.set(key, result.program)
    if (built.size > 4) built.delete(built.keys().next().value!)
  }
  return result
}

/** null вместо файлов только загружает компилятор. */
function request(files: SourceFile[] | null, { signal, onStatus }: RunOptions): Promise<GoBuild | null> {
  return new Promise((resolve, reject) => {
    const worker = toolchain ??= new Worker(new URL('./toolchain.worker.ts', import.meta.url), { type: 'module' })
    let compiling = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const cleanup = (kill: boolean) => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      worker.onmessage = worker.onerror = null
      if (kill) { worker.terminate(); toolchain = null }
    }
    const onAbort = () => { cleanup(true); reject(new Cancelled()) }
    worker.onerror = e => { e.preventDefault(); cleanup(true); reject(new RunnerUnavailable('Компилятор Go не запустился.')) }
    worker.onmessage = ({ data }: MessageEvent<ToolchainMessage>) => {
      switch (data.type) {
        case 'download': onStatus?.({ phase: 'download', loaded: data.loaded, total: data.total }); break
        case 'prepare': onStatus?.({ phase: 'prepare' }); break
        case 'compile':
          if (compiling) break
          compiling = true
          onStatus?.({ phase: 'compile' })
          timer = setTimeout(() => { cleanup(true); resolve({ ok: false, output: '', timeout: true }) }, COMPILE_TIMEOUT)
          break
        case 'ready': cleanup(false); resolve(null); break
        case 'built': cleanup(false); resolve({ ok: true, program: { module: data.module, wasmExec: data.wasmExec } }); break
        case 'failed': cleanup(false); resolve({ ok: false, output: data.output }); break
        case 'unavailable': cleanup(false); reject(new RunnerUnavailable(data.message)); break
      }
    }
    if (signal?.aborted) { onAbort(); return }
    signal?.addEventListener('abort', onAbort)
    worker.postMessage(files)
  })
}

function execute(program: Program, stdin: string, signal?: AbortSignal): Promise<ProgramResult> {
  const worker = new Worker(new URL('./program.worker.ts', import.meta.url), { type: 'module' })
  return hostProgram(worker, { signal, start: w => { w.postMessage({ ...program, stdin }) } })
}

export const runner: Runner = {
  async load(opts = {}) { await inTurn(() => request(null, opts)) },
  run: (req, opts = {}) => judge(req, opts, async harness => {
    const files = [{ name: 'main.go', code: req.code }]
    if (harness !== undefined) files.push({ name: 'check.go', code: harness })
    const b = await build(files, opts)
    if (!b.ok) {
      return b.timeout
        ? { kind: 'compile', title: 'Компиляция заняла слишком много времени', text: 'Попробуйте ещё раз.' }
        : explainGoBuild(b.output, harness !== undefined)
    }
    return async stdin => {
      const result = await execute(b.program, stdin, opts.signal)
      return { result, problem: explainGoRun(result) }
    }
  }),
}
