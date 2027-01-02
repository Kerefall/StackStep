#!/usr/bin/env bash
# Собирает React, DOM и разрешённые библиотеки для проверки (воркер) и живого просмотра (iframe).
# Нужны bash и node с установленными node_modules. Результат: public/runtimes/react/<hash>/ и manifest.json.
set -euo pipefail

frontend="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
out="${1:-$frontend/public/runtimes/react}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
cd "$frontend"

node --input-type=module - "$out" <<'JS'
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'

const out = process.argv[2]
const dir = 'src/runners/react/runtime'

// happy-dom рассчитан на Node. Сеть, файлы и процессы проверке не нужны: вместо них пустышки.
const real = {
  url: `export const URL = globalThis.URL, URLSearchParams = globalThis.URLSearchParams
    export const fileURLToPath = String, pathToFileURL = String, domainToASCII = d => { try { return new URL('http://' + d).hostname } catch { return '' } }
    export default { URL, URLSearchParams }`,
  perf_hooks: 'export const { performance, PerformanceObserver, PerformanceEntry } = globalThis; export default { performance }',
  crypto: 'export const webcrypto = globalThis.crypto; export const randomUUID = () => webcrypto.randomUUID(); export default webcrypto',
  'stream/web': 'export const { ReadableStream, WritableStream, TransformStream } = globalThis; export default {}',
  util: 'export const { TextEncoder, TextDecoder } = globalThis; export const inspect = { custom: Symbol.for("nodejs.util.inspect.custom") }; export default {}',
  vm: 'export const isContext = () => true; export const createContext = x => x; export class Script { runInContext() {} }; export default { isContext, createContext, Script }',
  buffer: `const enc = new TextEncoder(), dec = new TextDecoder()
    export class Buffer extends Uint8Array {
      static from(v, e) {
        if (typeof v === 'string') v = e === 'base64' ? Uint8Array.from(atob(v), c => c.charCodeAt(0)) : enc.encode(v)
        const b = new Buffer(v.byteLength ?? v.length); b.set(v instanceof ArrayBuffer ? new Uint8Array(v) : v); return b
      }
      static alloc(n) { return new Buffer(n) }
      static isBuffer(v) { return v instanceof Buffer }
      static byteLength(v) { return typeof v === 'string' ? enc.encode(v).length : v.byteLength }
      static concat(list) { const b = new Buffer(list.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of list) { b.set(x, i); i += x.length } return b }
      toString(e) { return e === 'base64' ? btoa(Array.from(this, c => String.fromCharCode(c)).join('')) : dec.decode(this) }
    }
    export const Blob = globalThis.Blob
    export default { Buffer, Blob }`,
}
const stub = `class Stub { constructor() { throw new Error('недоступно в браузере') } }
  module.exports = new Proxy({}, { get: (_, k) => k === '__esModule' ? false : k === 'default' ? module.exports : Stub, has: () => true })`
const nodeShims = {
  name: 'node-shims',
  setup(b) {
    b.onResolve({ filter: /^(node:)?(url|perf_hooks|crypto|stream|stream\/web|util|vm|buffer|fs|path|net|http|https|zlib|child_process)$|^(ws|buffer-image-size)$/ },
      a => ({ path: a.path.replace(/^node:/, ''), namespace: 'shim' }))
    b.onLoad({ filter: /.*/, namespace: 'shim' }, a => ({ contents: real[a.path] ?? stub, loader: 'js' }))
  },
}

// setImmediate есть только в Node, а happy-dom берёт его при загрузке. MessageChannel не растягивается до 4 мс.
const immediate = 'globalThis.setImmediate??=(()=>{const q=new Map,c=new MessageChannel;let n=0;c.port1.onmessage=e=>{const f=q.get(e.data);q.delete(e.data);f&&f()};globalThis.clearImmediate=i=>{q.delete(i)};return(f,...a)=>{q.set(++n,()=>f(...a));c.port2.postMessage(n);return n}})();'

const files = {}
for (const [name, entry] of [['worker', 'worker-entry.ts'], ['sandbox', 'sandbox-entry.ts']]) {
  const r = await build({
    entryPoints: [`${dir}/${entry}`], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8',
    legalComments: 'none', plugins: [nodeShims], logLevel: 'error',
    // Сборка React для разработки: нужны act() и предупреждения про key.
    define: { 'process.env.NODE_ENV': '"development"', global: 'globalThis' },
    banner: { js: name === 'worker' ? immediate + 'var process=globalThis.process??{env:{},platform:"browser",arch:"",argv:[],version:"",versions:{},on(){},off(){},listenerCount(){return 0},nextTick(f,...a){queueMicrotask(()=>f(...a))}};' : '' },
  })
  files[name] = r.outputFiles[0].contents
}
const hash = createHash('sha256').update(files.worker).update(files.sandbox).digest('hex').slice(0, 12)
for (const f of readdirSync(out)) if (f !== hash) rmSync(join(out, f), { recursive: true })
mkdirSync(join(out, hash), { recursive: true })
const manifest = {}
for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(out, hash, `${name}.js`), data)
  manifest[name] = `/runtimes/react/${hash}/${name}.js`
  console.log(`${name}.js: ${Math.round(data.length / 1024)} КБ, gzip ${Math.round(gzipSync(data, { level: 9 }).length / 1024)} КБ`)
}
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest) + '\n')
JS
