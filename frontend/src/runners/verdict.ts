// Правила сравнения. Должны давать тот же вердикт, что tools/validate-content.mjs.
import type { ProgramResult, TestResult } from './types'

export const normalize = (s: string): string =>
  s.replace(/\r\n/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '')

export const stdoutPassed = (r: ProgramResult, expected: string): boolean =>
  r.outcome === 'exit' && r.exitCode === 0 && normalize(r.stdout) === normalize(expected)

export interface HarnessVerdict { passed: boolean; tests: TestResult[]; output: string }

export function harnessVerdict(r: ProgramResult): HarnessVerdict {
  const tests: TestResult[] = []
  const output: string[] = []
  for (const line of r.stdout.split('\n')) {
    if (line.startsWith('##PASS ')) tests.push({ name: line.slice(7).trim(), passed: true })
    else if (line.startsWith('##FAIL ')) {
      const rest = line.slice(7)
      const i = rest.indexOf(': ')
      tests.push(i < 0
        ? { name: rest.trim(), passed: false }
        : { name: rest.slice(0, i), passed: false, message: rest.slice(i + 2) })
    } else output.push(line)
  }
  const passed = r.outcome === 'exit' && r.exitCode === 0 && tests.length > 0 && tests.every(t => t.passed)
  return { passed, tests, output: output.join('\n') }
}

/** Делит SQL на операторы с учётом строк, комментариев и тел триггеров. */
export function splitSQL(sql: string): string[] {
  const out: string[] = []
  let cur = '', depth = 0
  const isTrigger = () => /^\s*CREATE\s+(TEMP(ORARY)?\s+)?TRIGGER\b/i.test(cur)
  const re = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|\w+|[\s\S]/g
  for (const [t] of sql.matchAll(re)) {
    if (/^(--|\/\*)/.test(t)) { cur += ' '; continue }
    if (isTrigger()) {
      if (/^(begin|case)$/i.test(t)) depth++
      else if (/^end$/i.test(t)) depth--
    }
    if (t === ';' && depth <= 0) {
      if (cur.trim()) out.push(cur.trim())
      cur = ''; depth = 0
    } else cur += t
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}

export interface SqlResult { columns: string[]; rows: unknown[][] }

export function sameResult(a: SqlResult | null, b: SqlResult | null, ordered: boolean): boolean {
  if (!a || !b) return false
  if (a.columns.length !== b.columns.length || a.rows.length !== b.rows.length) return false
  const key = (r: unknown[]) => JSON.stringify(r.map(v => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))
  const x = a.rows.map(key), y = b.rows.map(key)
  if (!ordered) { x.sort(); y.sort() }
  return x.every((v, i) => v === y[i])
}

/** Первая строка, в которой вывод расходится с ожидаемым. null: отличий нет или строка всего одна. */
export function firstDifference(actual: string, expected: string): number | null {
  const a = normalize(actual).split('\n'), e = normalize(expected).split('\n')
  if (a.length < 2 && e.length < 2) return null
  for (let i = 0; i < Math.max(a.length, e.length); i++) if (a[i] !== e[i]) return i + 1
  return null
}
