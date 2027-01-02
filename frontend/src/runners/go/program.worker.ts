import { createMemFS } from './memfs'
import { execGo, loadWasmExec } from './exec'
import { OutputBuffer } from '../output'
import { OUTPUT_LIMIT, type ProgramMessage } from '../worker-host'
import { lockDown } from '../sandbox'

export interface ProgramRequest { module: WebAssembly.Module; wasmExec: string; stdin: string }

const post = self.postMessage.bind(self) as (m: ProgramMessage) => void

self.onmessage = async ({ data }: MessageEvent<ProgramRequest>) => {
  const dec = { 1: new TextDecoder(), 2: new TextDecoder() }
  const out = new OutputBuffer((fd, text) => { post({ type: 'out', fd, text }) }, OUTPUT_LIMIT)
  const crash = (e: unknown) => {
    out.flush()
    // Вложенные вызовы Go занимают стек самого движка WebAssembly, и он может кончиться раньше лимита Go.
    if (e instanceof RangeError || /call stack|recursion/i.test(String(e))) post({ type: 'done', exitCode: 2, outcome: 'stack-overflow' })
    else { post({ type: 'out', fd: 2, text: String(e) }); post({ type: 'done', exitCode: 2 }) }
  }
  self.addEventListener('error', e => { e.preventDefault(); crash(e.error ?? e.message) })
  try {
    await loadWasmExec(data.wasmExec, '/work')
  } catch {
    post({ type: 'unavailable', message: 'Не удалось загрузить среду выполнения Go.' })
    return
  }
  const mem = createMemFS({
    cwd: '/work', stdin: new TextEncoder().encode(data.stdin),
    onOutput: (fd, b) => { out.write(fd, dec[fd].decode(b, { stream: true })) },
  })
  const timer = setInterval(() => { out.flush() }, 100)
  lockDown(self)
  post({ type: 'start' })
  try {
    const exitCode = await execGo(data.module, ['main'], mem, { PWD: '/work', TMPDIR: '/tmp' })
    out.flush()
    post({ type: 'done', exitCode })
  } catch (e) { crash(e) } finally { clearInterval(timer) }
}
