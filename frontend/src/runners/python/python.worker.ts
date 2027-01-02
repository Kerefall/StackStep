// Один воркер выполняет одну программу: состояние интерпретатора не переходит между запусками.
import driver from './driver.py?raw'
import { OutputBuffer } from '../output'
import { lockDown } from '../sandbox'
import { OUTPUT_LIMIT, type ProgramMessage } from '../worker-host'

export type PythonRequest =
  | { type: 'boot'; base: string; wasm: WebAssembly.Module; stdlib: Uint8Array<ArrayBuffer> }
  | { type: 'run'; code: string; harness: string | null; stdin: string }

interface PyProxy { get(name: string): (...args: unknown[]) => unknown }
interface Pyodide {
  toPy(o: object): PyProxy
  runPython(code: string, options: { globals: PyProxy; filename: string }): void
  setStdout(o: { write: (b: Uint8Array) => number }): void
  setStderr(o: { write: (b: Uint8Array) => number }): void
}
// undefined превращается в None, а null — в особый объект JsNull.
type Run = (code: string, harness: string | undefined, stdin: string) => number

// Столько записей уходит сразу: последние строки перед зависанием не должны потеряться в буфере.
const EAGER_WRITES = 1000

const post = self.postMessage.bind(self) as (m: ProgramMessage) => void
const out = new OutputBuffer((fd, text) => { post({ type: 'out', fd, text }) }, OUTPUT_LIMIT)
let booted: Promise<Run>

async function boot({ base, wasm, stdlib }: Extract<PythonRequest, { type: 'boot' }>): Promise<Run> {
  // Файлы уже загружены страницей, поэтому Pyodide получает их из памяти, а wasm не компилируется заново.
  const nativeFetch = self.fetch.bind(self)
  self.fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.endsWith('.wasm')) return new Response(null, { headers: { 'Content-Type': 'application/wasm' } })
    if (url.endsWith('python_stdlib.zip')) return new Response(stdlib)
    return nativeFetch(input, init)
  }
  WebAssembly.instantiateStreaming = async (_source, imports) => ({ module: wasm, instance: await WebAssembly.instantiate(wasm, imports) })
  const { loadPyodide } = await import(/* @vite-ignore */ `${base}pyodide.mjs`) as { loadPyodide: (o: object) => Promise<Pyodide> }
  const py = await loadPyodide({ indexURL: base })

  let writes = 0
  const sink = (fd: 1 | 2) => {
    const dec = new TextDecoder()
    return { write: (b: Uint8Array) => {
      out.write(fd, dec.decode(b, { stream: true }))
      if (writes++ < EAGER_WRITES) out.flush()
      return b.length
    } }
  }
  py.setStdout(sink(1))
  py.setStderr(sink(2))
  const scope = py.toPy({ __name__: 'stackstep_driver' })
  py.runPython(driver, { globals: scope, filename: 'driver.py' })
  return scope.get('run') as Run
}

self.onmessage = async ({ data }: MessageEvent<PythonRequest>) => {
  if (data.type === 'boot') {
    booted = boot(data)
    booted.catch(() => undefined)
    return
  }
  let run: Run
  try { run = await booted } catch (e) {
    post({ type: 'unavailable', message: `Не удалось запустить Python (${(e as Error).message}).` })
    return
  }
  lockDown(self)
  post({ type: 'start' })
  try {
    const exitCode = run(data.code, data.harness ?? undefined, data.stdin)
    out.flush()
    post({ type: 'done', exitCode })
  } catch (e) {
    out.flush()
    if (e instanceof RangeError || /call stack|recursion/i.test(String(e))) { post({ type: 'done', exitCode: 1, outcome: 'stack-overflow' }); return }
    post({ type: 'out', fd: 2, text: String(e) })
    post({ type: 'done', exitCode: 1 })
  }
}
