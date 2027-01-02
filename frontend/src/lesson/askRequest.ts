// Сборка запроса к помощнику: пределы здесь чуть строже серверных.
import type { AskBody, AskMode, AskTurn, Step } from '../api/types'
import type { Problem, Report, SqlTable } from '../runners/types'

const MAX_QUESTION = 1000
const MAX_CODE = 16 * 1024
const MAX_RESULT = 4 * 1024
const MAX_TURNS = 6
const MAX_TURN = 2000
/** Сервер принимает до 64 КБ, оставляем запас. */
const MAX_BODY = 60 * 1024

const bytes = (s: string) => new TextEncoder().encode(s).length
const clean = (s: string) => s.replaceAll('\0', '')
/** Не больше max байт UTF-8, символы не разрезаются. */
export const cutBytes = (s: string, max: number) => s.slice(0, new TextEncoder().encodeInto(s, new Uint8Array(max)).read)
const cutChars = (s: string, max: number) => s.length <= max ? s : Array.from(s.slice(0, max * 2)).slice(0, max).join('')

const problem = (p: Problem) => `${p.title}${p.line ? `, строка ${p.line}` : ''}\n${cutChars(p.text, 1200)}`
const table = (label: string, t: SqlTable) =>
  `${label} (строк: ${t.total}):\n${[t.columns, ...t.rows.slice(0, 5)].map(r => cutChars(r.map(v => v instanceof Uint8Array ? 'blob' : String(v ?? 'NULL')).join(' | '), 200)).join('\n')}`

export function summarize(r: Report): string {
  const out: string[] = []
  if (r.problem) out.push(problem(r.problem))
  const failed = r.tests.filter(t => !t.passed)
  if (r.tests.length) out.push(`Пройдено тестов: ${r.tests.length - failed.length} из ${r.tests.length}`)
  for (const t of failed.slice(0, 3)) {
    out.push([
      `Тест «${t.name}» не пройден`,
      t.message && cutChars(t.message, 400),
      t.problem && problem(t.problem),
      t.stdin && `Ввод:\n${cutChars(t.stdin, 200)}`,
      t.expected !== undefined && `Ожидалось:\n${cutChars(t.expected, 400)}\nПолучено:\n${cutChars(t.actual ?? '', 400)}`,
    ].filter(Boolean).join('\n'))
  }
  if (r.table?.expected) out.push(table('Ожидалось', r.table.expected))
  if (r.table?.actual) out.push(table('Получено', r.table.actual))
  if (r.output.trim()) out.push(`Вывод программы:\n${cutChars(r.output, 400)}`)
  return out.join('\n\n') || 'Проверка не пройдена'
}

export interface AskInput {
  course: string
  lesson: string
  step: string
  type: Step['type']
  mode: AskMode
  question: string
  code?: string
  /** Последняя неудачная проверка. */
  report?: Report
  history: AskTurn[]
}

export function askRequest({ course, lesson, step, type, mode, question, code, report, history }: AskInput): AskBody {
  const body: AskBody = {
    course, lesson, step, mode,
    question: cutChars(clean(question).trim(), MAX_QUESTION),
    history: history.map(t => ({ role: t.role, text: cutChars(clean(t.text), MAX_TURN) })).filter(t => t.text.trim()).slice(-MAX_TURNS),
  }
  if (type === 'code') {
    if (code) body.code = cutBytes(clean(code), MAX_CODE)
    if (report) body.result = cutBytes(clean(summarize(report)), MAX_RESULT)
  }
  while (body.history.length && bytes(JSON.stringify(body)) > MAX_BODY) body.history.shift()
  return body
}
