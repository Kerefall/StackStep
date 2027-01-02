// Загрузка среды выполнения из /runtimes/<name>/<hash>/ с прогрессом. Используется и для C#.
export interface RuntimeFile { file: string; size: number; gzSize: number }
export interface RuntimeManifest { hash: string; version: string; files: RuntimeFile[] }
export interface Runtime { base: string; files: Map<string, Uint8Array<ArrayBuffer>> }

export async function loadRuntime(name: string, onProgress: (loaded: number, total: number) => void): Promise<Runtime> {
  const root = new URL(`${import.meta.env.BASE_URL}runtimes/${name}/`, location.origin).href
  const res = await fetch(`${root}manifest.json`, { cache: 'no-cache' })
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error('нет manifest.json')
  const manifest = await res.json() as RuntimeManifest
  const base = `${root}${manifest.hash}/`
  const total = manifest.files.reduce((s, f) => s + f.gzSize, 0)
  const loaded = manifest.files.map(() => 0)
  let last = 0
  const files = await Promise.all(manifest.files.map(async (f, i) => {
    const data = await download(base + f.file, f.size, bytes => {
      // Браузер показывает уже распакованные байты, а ученику важен объём загрузки.
      loaded[i] = bytes / f.size * f.gzSize
      const sum = Math.round(loaded.reduce((a, b) => a + b, 0))
      if (sum >= total || performance.now() - last > 80) { last = performance.now(); onProgress(sum, total) }
    })
    return [f.file, data] as const
  }))
  return { base, files: new Map(files) }
}

async function download(url: string, size: number, onBytes: (n: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url)
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`)
      const out = new Uint8Array(size)
      const reader = res.body.getReader()
      let at = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        if (at + value.length > size) throw new Error('файл повреждён')
        out.set(value, at)
        onBytes(at += value.length)
      }
      if (at !== size) throw new Error('файл повреждён')
      return out
    } catch (e) {
      if (attempt >= 2) throw e
      await new Promise(r => setTimeout(r, 1000 * (attempt + 1)))
    }
  }
}
