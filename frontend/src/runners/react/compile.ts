// Подготовка модуля ученика: одинакова для проверки в браузере, просмотра и tools/checkers/react.mjs.
import { transform } from 'sucrase'

export const MODULES = [
  'react', 'react-dom', 'react-dom/client', 'react-router', 'zustand', 'zustand/middleware',
  '@tanstack/react-query', 'react-hook-form', '@hookform/resolvers/zod', 'zod',
] as const
/** Его подключает сам компилятор JSX. */
const INTERNAL = 'react/jsx-runtime'

export const HELPERS = [
  'test', 'assert', 'assertEqual', 'render', 'renderHook', 'screen', 'within', 'click', 'dblClick', 'hover', 'unhover', 'type', 'clear',
  'selectOption', 'press', 'submit', 'focus', 'blur', 'fireEvent', 'waitFor', 'sleep', 'act', 'mockFn', 'mockFetch', 'renderCount', 'consoleErrors',
] as const

export interface CompileError { error: string; line?: number }

const lineAt = (code: string, pos: number) => code.slice(0, pos).split('\n').length

function syntaxText(message: string): string {
  const m = message.replace(/^Error transforming [^:]*: /, '').replace(/\s*\(\d+:\d+\)$/, '')
  if (/Unterminated JSX contents/.test(m)) return 'Тег JSX не закрыт.'
  if (/Unterminated string/.test(m)) return 'Строка не закрыта кавычкой.'
  if (/Unterminated template/.test(m)) return 'Шаблонная строка не закрыта.'
  if (/^Unexpected token/.test(m)) return `Синтаксическая ошибка: лишний или пропущенный символ. ${m}`
  return `Синтаксическая ошибка. ${m}`
}

/** JSX и типы → CommonJS. Номера строк не меняются. */
export function compile(code: string): { js: string } | CompileError {
  let js: string
  try {
    js = transform(code, {
      transforms: ['jsx', 'typescript', 'imports'], jsxRuntime: 'automatic', production: true, disableESTransforms: true,
      // Иначе лишний импорт молча исчезал бы, даже запрещённый.
      keepUnusedImports: true, filePath: 'код',
    }).code
  } catch (e) {
    const message = String((e as Error).message)
    const line = /\((\d+):\d+\)$/.exec(message)?.[1]
    return { error: syntaxText(message), line: line ? Number(line) : undefined }
  }
  for (const [, name] of js.matchAll(/\b(?:require|import)\(\s*['"]([^'"\n]+)['"]\s*\)/g)) {
    if (!name || name === INTERNAL || (MODULES as readonly string[]).includes(name)) continue
    // Ищем в исходном тексте: в скомпилированном совпасть могла и обычная строка.
    const at = code.search(new RegExp(`\\b(?:from|import|import\\s*\\(|require\\s*\\()\\s*['"]${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`))
    if (at >= 0) return { error: importError(name), line: lineAt(code, at) }
  }
  return { js }
}

export function importError(name: string): string {
  const why = /^[./]/.test(name) ? 'Весь код задачи лежит в одном файле, другие файлы импортировать нельзя.' : `Доступны: ${MODULES.join(', ')}.`
  return `Модуль «${name}» недоступен. ${why}`
}

/** Строки перед первой строкой ученика в скрипте buildScript. */
const HEAD_LINES = 2

/** head — одна строка, в браузере importScripts. Тест выполняется внутри модуля ученика и видит его объявления. */
export function buildScript(head: string, js: string, test?: string): string {
  const tail = test === undefined ? '' : `;await (async (Default, { ${HELPERS.join(', ')} }, exports) => {{\n${test}\n}})(exports.default, __helpers, {})`
  return `${head}\n__stackstep(${test !== undefined}, async (require, exports, __helpers) => { "use strict";\n${js}\n${tail}\n})`
}

const FRAME = /(?:blob:[^\s)]*?|stackstep-main\.js):(\d+):(\d+)/

/** Номера строк скрипта → строки ученика; кадры среды убираются. */
export function mapStack(text: string, lineCount: number, headLines = HEAD_LINES): { text: string; line?: number } {
  let first: number | undefined
  const lines = text.split('\n').flatMap(l => {
    const m = FRAME.exec(l)
    if (!m) return /^\s+at |^[^\s]*@/.test(l) ? [] : [l]
    const line = Number(m[1]) - headLines
    if (line < 1) return []
    if (line > lineCount) return [l.replace(m[0], 'проверка')]
    first ??= line
    return [l.replace(m[0], `строка ${line}:${m[2]}`)]
  })
  return { text: lines.join('\n'), line: first }
}

/** Метка кадра в сообщении теста → «(строка N)», если это код ученика. */
export const mapMarks = (text: string, lineCount: number): string => text.replace(/ ⟦(.*?)⟧/g, (_, frame: string) => {
  const { line } = mapStack(frame, lineCount)
  return line ? ` (строка ${line})` : ''
})
