import type { Database, SqlJsStatic } from 'sql.js'
import { sameResult, splitSQL } from '../verdict'
import type { CellValue, SqlTable } from '../types'

export const ROW_LIMIT = 20_000
const SHOWN_ROWS = 200

export interface SqlRequest { mode: 'check' | 'run'; setup: string; sql: string; solution: string; verify?: string; ordered: boolean }
export type SqlResponse =
  | { type: 'result'; passed: boolean; actual: SqlTable | null; expected?: SqlTable }
  | { type: 'error'; message: string }
  | { type: 'broken'; message: string }

interface Result { columns: string[]; rows: CellValue[][] }

function execute(db: Database, sql: string): Result | null {
  let result: Result | null = null
  for (const source of splitSQL(sql)) {
    const st = db.prepare(source)
    try {
      const columns = st.getColumnNames()
      const rows: CellValue[][] = []
      while (st.step()) {
        if (!columns.length) continue
        if (rows.length >= ROW_LIMIT) throw new Error(`Запрос вернул больше ${ROW_LIMIT} строк. Проверьте условия соединения или рекурсии.`)
        rows.push(st.get())
      }
      if (columns.length) result = { columns, rows }
    } finally { st.free() }
  }
  return result
}

function inFreshDB(SQL: SqlJsStatic, setup: string, sql: string, verify?: string): Result | null {
  const db = new SQL.Database()
  try {
    db.run('PRAGMA foreign_keys=ON')
    db.run(setup)
    const result = execute(db, sql)
    return verify ? execute(db, verify) : result
  } finally { db.close() }
}

const shown = (r: Result | null): SqlTable | null => r && { columns: r.columns, rows: r.rows.slice(0, SHOWN_ROWS), total: r.rows.length }

export function runSql(SQL: SqlJsStatic, q: SqlRequest): SqlResponse {
  const check = q.mode === 'check'
  const verify = check ? q.verify : undefined
  let expected: Result | null
  try {
    expected = inFreshDB(SQL, q.setup, check ? q.solution : '', verify)
  } catch (e) { return { type: 'broken', message: (e as Error).message } }
  if (check && !expected) return { type: 'broken', message: 'Эталонное решение не вернуло результат.' }
  try {
    const actual = inFreshDB(SQL, q.setup, q.sql, verify)
    return check
      ? { type: 'result', passed: sameResult(actual, expected, q.ordered), actual: shown(actual), expected: shown(expected)! }
      : { type: 'result', passed: false, actual: shown(actual) }
  } catch (e) { return { type: 'error', message: (e as Error).message } }
}
