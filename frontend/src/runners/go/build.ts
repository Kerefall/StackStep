import { createMemFS } from './memfs'
import { execGo } from './exec'

export interface Manifest {
  hash: string
  goVersion: string
  wasmExec: string
  compile: Asset
  link: Asset
  packages: Asset
  index: Record<string, [number, number]>
  public: string[]
}
export interface Asset { file: string; size: number; gzSize: number }

export interface Toolchain { manifest: Manifest; compile: WebAssembly.Module; link: WebAssembly.Module; packages: Uint8Array }

export type SourceFile = { name: string; code: string }
export type BuildResult = { ok: true; wasm: Uint8Array<ArrayBuffer> } | { ok: false; output: string }

const WORK = '/work'

// os тянет за собой syscall/js. Без него среда выполнения вместо «deadlock» падает с nil pointer dereference.
const SUPPORT: SourceFile = { name: 'zz_support.go', code: 'package main\n\nimport _ "os"\n' }

export async function buildGo(tc: Toolchain, program: SourceFile[]): Promise<BuildResult> {
  const sources = program.every(s => /^\s*package\s+main\b/m.test(s.code)) ? [...program, SUPPORT] : program
  const enc = new TextEncoder()
  const { index, public: allowed } = tc.manifest
  const files: Record<string, Uint8Array> = {}
  for (const [path, [offset, length]] of Object.entries(index)) {
    files[`/pkg/${path}.a`] = tc.packages.subarray(offset, offset + length)
  }
  const importcfg = (paths: string[]) => enc.encode(paths.map(p => `packagefile ${p}=/pkg/${p}.a\n`).join(''))
  files[`${WORK}/compile.cfg`] = importcfg(allowed)
  files[`${WORK}/link.cfg`] = importcfg(Object.keys(index))
  for (const s of sources) files[`${WORK}/${s.name}`] = enc.encode(s.code)

  let output = ''
  const dec = new TextDecoder()
  const mem = createMemFS({ files, cwd: WORK, onOutput: (_fd, b) => { if (output.length < 65536) output += dec.decode(b, { stream: true }) } })
  const env = { PWD: WORK, GOOS: 'js', GOARCH: 'wasm', GOROOT: '/go', TMPDIR: '/tmp' }

  const compiled = await execGo(tc.compile, [
    'compile', '-p', 'main', '-complete', '-pack', '-trimpath', `${WORK}=>`, '-importcfg', `${WORK}/compile.cfg`, '-o', `${WORK}/main.a`,
    ...sources.map(s => `./${s.name}`),
  ], mem, env)
  if (compiled !== 0) return { ok: false, output }
  const linked = await execGo(tc.link, [
    'link', '-importcfg', `${WORK}/link.cfg`, '-s', '-w', '-buildmode=exe', '-o', `${WORK}/out.wasm`, `${WORK}/main.a`,
  ], mem, env)
  if (linked !== 0) return { ok: false, output }
  return { ok: true, wasm: mem.readFile(`${WORK}/out.wasm`).slice() }
}
