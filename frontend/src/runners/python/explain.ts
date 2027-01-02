import { explainLimit } from '../explain'
import type { Problem, ProgramResult } from '../types'

export function explainPython(r: ProgramResult): Problem | undefined {
  const limit = explainLimit(r)
  if (limit) return limit
  if (r.exitCode === 0) return undefined
  const text = r.stderr.trim()
  const at = [...text.matchAll(/File "main\.py", line (\d+)/g)].at(-1)?.[1]
  const line = at ? Number(at) : undefined
  const last = text.slice(text.lastIndexOf('\n') + 1)
  if (/^(SyntaxError|IndentationError|TabError)\b/.test(last) && !text.startsWith('Traceback')) {
    return { kind: 'compile', title: 'Синтаксическая ошибка', text, line }
  }
  const title = last.startsWith('EOFError') ? 'Программа ждёт ввод, а он закончился'
    : last.startsWith('RecursionError') ? 'Слишком глубокая рекурсия'
      : text ? 'Ошибка во время выполнения' : `Программа завершилась с кодом ${r.exitCode}`
  return { kind: 'runtime', title, text: text.length > 6000 ? `${text.slice(0, 6000)}\n…` : text, line }
}
