import type { Asset, Manifest } from './build'

const CACHE_PREFIX = 'stackstep-go-'

const isGzip = (b: Uint8Array) => b[0] === 0x1f && b[1] === 0x8b

async function openCache(hash: string): Promise<Cache | null> {
  try {
    const name = CACHE_PREFIX + hash
    for (const k of await caches.keys()) if (k.startsWith(CACHE_PREFIX) && k !== name) await caches.delete(k)
    return await caches.open(name)
  } catch { return null }
}

/**
 * Сервер может отдать .gz как файл или с Content-Encoding: gzip, и тогда браузер уже распаковал его.
 * Поэтому формат определяется по первым байтам.
 */
export async function unpack(bytes: Uint8Array<ArrayBuffer>, size: number): Promise<Uint8Array<ArrayBuffer>> {
  let data = bytes
  if (isGzip(bytes)) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    data = new Uint8Array(await new Response(stream).arrayBuffer())
  }
  if (data.length !== size) throw new Error('файл повреждён')
  return data
}

async function download(url: string, asset: Asset, onBytes: (gzBytes: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  const res = await fetch(url)
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0, scale = 1
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    if (!chunks.length) scale = isGzip(value) ? 1 : asset.gzSize / asset.size
    chunks.push(value)
    length += value.length
    onBytes(Math.min(asset.gzSize, length * scale))
  }
  const out = new Uint8Array(length)
  let at = 0
  for (const c of chunks) { out.set(c, at); at += c.length }
  return out
}

export async function loadManifest(base: string): Promise<Manifest> {
  const res = await fetch(`${base}manifest.json`, { cache: 'no-cache' })
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('нет manifest.json')
  return await res.json() as Manifest
}

export async function loadAssets(base: string, m: Manifest, onProgress: (loaded: number, total: number) => void) {
  const cache = await openCache(m.hash)
  const list = [m.compile, m.link, m.packages]
  const total = list.reduce((s, a) => s + a.gzSize, 0)
  const loaded = list.map(() => 0)
  let last = 0
  const report = (i: number, n: number) => {
    loaded[i] = n
    const sum = loaded.reduce((a, b) => a + b, 0)
    if (sum === total || performance.now() - last > 80) { last = performance.now(); onProgress(sum, total) }
  }
  return await Promise.all(list.map(async (asset, i) => {
    const url = `${base}${m.hash}/${asset.file}.gz`
    const hit = await cache?.match(url)
    if (hit) {
      try {
        const data = await unpack(new Uint8Array(await hit.arrayBuffer()), asset.size)
        report(i, asset.gzSize)
        return data
      } catch { await cache?.delete(url) }
    }
    for (let attempt = 0; ; attempt++) {
      try {
        const bytes = await download(url, asset, n => report(i, n))
        const data = await unpack(bytes, asset.size)
        // Кэш может не влезть в квоту, тогда останется обычный HTTP-кэш.
        await cache?.put(url, new Response(bytes)).catch(() => undefined)
        report(i, asset.gzSize)
        return data
      } catch (e) {
        if (attempt >= 2) throw e
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)))
      }
    }
  }))
}
