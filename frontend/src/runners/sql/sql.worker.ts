import initSqlJs from 'sql.js/dist/sql-wasm-browser.js'
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url'
import type { SqlJsStatic } from 'sql.js'
import { runSql, type SqlRequest } from './engine'

let ready: Promise<SqlJsStatic> | null = null

async function load(): Promise<SqlJsStatic> {
  const res = await fetch(wasmUrl)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return initSqlJs({ wasmBinary: await res.arrayBuffer() })
}

self.onmessage = async ({ data }: MessageEvent<SqlRequest>) => {
  let SQL: SqlJsStatic
  try { SQL = await (ready ??= load()) } catch {
    self.postMessage({ type: 'unavailable' })
    return
  }
  self.postMessage({ type: 'start' })
  self.postMessage(runSql(SQL, data))
}
