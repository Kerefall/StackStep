import { loadAssets, loadManifest } from './assets'
import { buildGo, type SourceFile, type Toolchain } from './build'
import { loadWasmExec } from './exec'

export type ToolchainMessage =
  | { type: 'download'; loaded: number; total: number }
  | { type: 'prepare' }
  | { type: 'ready' }
  | { type: 'compile' }
  | { type: 'built'; module: WebAssembly.Module; wasmExec: string; goVersion: string }
  | { type: 'failed'; output: string }
  | { type: 'unavailable'; message: string }

const post = (m: ToolchainMessage) => { self.postMessage(m) }
const base = new URL(`${import.meta.env.BASE_URL}go-toolchain/`, self.location.origin).href
let ready: Promise<Toolchain> | null = null

async function load(): Promise<Toolchain> {
  const manifest = await loadManifest(base)
  const [compile, link, packages] = await loadAssets(base, manifest, (loaded, total) => { post({ type: 'download', loaded, total }) })
  post({ type: 'prepare' })
  await loadWasmExec(`${base}${manifest.hash}/${manifest.wasmExec}`, '/work')
  const [c, l] = await Promise.all([WebAssembly.compile(compile!), WebAssembly.compile(link!)])
  return { manifest, compile: c, link: l, packages: packages! }
}

self.onmessage = async ({ data }: MessageEvent<SourceFile[] | null>) => {
  let tc: Toolchain
  try {
    tc = await (ready ??= load())
  } catch (e) {
    ready = null
    post({ type: 'unavailable', message: `Не удалось загрузить компилятор Go (${(e as Error).message}). Проверьте соединение и попробуйте ещё раз.` })
    return
  }
  if (!data) { post({ type: 'ready' }); return }
  post({ type: 'compile' })
  try {
    const r = await buildGo(tc, data)
    if (!r.ok) { post({ type: 'failed', output: r.output }); return }
    post({ type: 'built', module: await WebAssembly.compile(r.wasm), wasmExec: `${base}${tc.manifest.hash}/${tc.manifest.wasmExec}`, goVersion: tc.manifest.goVersion })
  } catch (e) {
    post({ type: 'unavailable', message: `Компилятор Go остановился: ${(e as Error).message}` })
  }
}
