// Переводит результат запуска в сообщение для ученика.
import type { Problem, ProgramResult } from './types'
import { OUTPUT_LIMIT, RUN_TIMEOUT } from './worker-host'

/** Таймаут, лишний вывод и переполнение стека одинаковы для всех языков. */
export function explainLimit(r: ProgramResult): Problem | undefined {
  switch (r.outcome) {
    case 'exit': return undefined
    case 'timeout': return {
      kind: 'timeout', title: 'Программа не завершилась вовремя',
      text: `Остановлена через ${RUN_TIMEOUT / 1000} секунд. Проверьте условия выхода из циклов и ожидания.`,
    }
    case 'output-limit': return {
      kind: 'output-limit', title: 'Слишком много вывода',
      text: `Программа напечатала больше ${OUTPUT_LIMIT / 1024} КБ и остановлена. Возможно, цикл не заканчивается.`,
    }
    case 'stack-overflow': return {
      kind: 'runtime', title: 'Переполнение стека',
      text: 'Функция вызывает саму себя слишком много раз. Проверьте условие выхода из рекурсии.',
    }
  }
}

export function explainGoBuild(output: string, harness: boolean): Problem {
  const text = output.replace(/^(?:\.\/|\/work\/)/gm, '')
    .replace(/could not import (\S+) \(.*?\)$/gm, 'пакет $1 недоступен в браузере')
    .replace(/^\S*link: /gm, '').trim()
  const line = /^main\.go:(\d+)/m.exec(text)?.[1]
  const hints: string[] = []
  if (/function main is undeclared/.test(text)) hints.push('В программе нет функции main().')
  if (harness && /main redeclared/.test(text)) hints.push('Функция main() уже есть в проверке этой задачи. Уберите свою.')
  else if (harness && /^check\.go:/m.test(text)) hints.push('Проверка (check.go) не смогла использовать ваш код. Сверьте имена и типы с условием.')
  return { kind: 'compile', title: 'Код не компилируется', text: [...hints, text].join('\n'), line: line ? Number(line) : undefined }
}

export function explainGoRun(r: ProgramResult): Problem | undefined {
  const limit = explainLimit(r)
  if (limit) return limit
  if (r.exitCode === 0) return undefined
  const text = r.stderr.trim()
  const stack = /\bmain\.go:(\d+)/.exec(text)?.[1]
  const line = stack ? Number(stack) : undefined
  const title = /all goroutines are asleep - deadlock!/.test(text) ? 'Взаимная блокировка: все горутины ждут'
    : /stack overflow|goroutine stack exceeds/.test(text) ? 'Переполнение стека'
      : /^panic: /m.test(text) ? 'Паника во время выполнения'
        : `Программа завершилась с кодом ${r.exitCode}`
  return { kind: 'runtime', title, text: text.length > 6000 ? `${text.slice(0, 6000)}\n…` : text, line }
}

export function explainJs(r: ProgramResult & { line?: number; syntax?: boolean }): Problem | undefined {
  const limit = explainLimit(r)
  if (limit) return limit
  if (r.exitCode === 0) return undefined
  if (r.syntax) return { kind: 'compile', title: 'Синтаксическая ошибка', text: r.line ? r.stderr : `${r.stderr}\nВозможно, где-то не закрыта скобка или кавычка.`, line: r.line }
  if (/Maximum call stack size exceeded|too much recursion/.test(r.stderr)) {
    return { ...explainLimit({ ...r, outcome: 'stack-overflow' })!, line: r.line }
  }
  return { kind: 'runtime', title: r.stderr ? 'Ошибка во время выполнения' : `Программа завершилась с кодом ${r.exitCode}`, text: r.stderr.trim(), line: r.line }
}
