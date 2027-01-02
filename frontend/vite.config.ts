import react from '@vitejs/plugin-react'
import { buildSync } from 'esbuild'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { mockApi } from './mock/plugin'
import { prerender } from './scripts/prerender.ts'

const root = fileURLToPath(new URL('.', import.meta.url))

/** Отдаёт собранный src/runners/js/prelude.ts строкой: он встраивается в blob-воркер вместе с кодом ученика. */
function jsPrelude(): Plugin {
  const id = 'virtual:js-prelude'
  return {
    name: 'js-prelude',
    resolveId: source => source === id ? '\0' + id : undefined,
    load(source) {
      if (source !== '\0' + id) return
      const r = buildSync({
        absWorkingDir: root, entryPoints: ['src/runners/js/prelude.ts'],
        bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', metafile: true,
      })
      for (const f of Object.keys(r.metafile.inputs)) if (!f.includes('node_modules')) this.addWatchFile(resolve(root, f))
      return `export default ${JSON.stringify(r.outputFiles[0]!.text.trim())}`
    },
  }
}

export default defineConfig(({ mode }) => {
  const mock = mode === 'mock'
  const proxy = mock ? undefined : { '/api': 'http://localhost:8080' }
  return {
    plugins: [react(), jsPrelude(), prerender(), ...(mock ? [mockApi()] : [])],
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5174, strictPort: true, proxy },
    worker: { format: 'es' as const },
    // data:-адреса не проходят CSP.
    build: { assetsInlineLimit: 0, target: 'es2022', chunkSizeWarningLimit: 700 },
    test: { environment: 'node', include: ['tests/**/*.test.{ts,tsx}'], testTimeout: 60_000 },
  }
})
