import { explainLimit } from '../explain'
import type { Problem, ProgramResult } from '../types'

export function explainCSharpBuild(errors: string): Problem {
  const text = errors.trim()
  const line = /^Program\.cs\((\d+),/m.exec(text)?.[1]
  const hint = !line && /^Tests\.cs\(/m.test(text) ? 'Проверка (Tests.cs) не смогла использовать ваш код. Сверьте имена и типы с условием.\n' : ''
  return { kind: 'compile', title: 'Код не компилируется', text: hint + text, line: line ? Number(line) : undefined }
}

export function explainCSharp(r: ProgramResult): Problem | undefined {
  const limit = explainLimit(r)
  if (limit) return limit
  if (r.exitCode === 0) return undefined
  const text = r.stderr.trim()
  const line = /\bProgram\.cs:line (\d+)/.exec(text)?.[1]
  const title = text.includes('Unhandled exception.') ? 'Необработанное исключение' : `Программа завершилась с кодом ${r.exitCode}`
  return { kind: 'runtime', title, text: text.length > 6000 ? `${text.slice(0, 6000)}\n…` : text, line: line ? Number(line) : undefined }
}
