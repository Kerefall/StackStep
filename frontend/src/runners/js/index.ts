import prelude from 'virtual:js-prelude'
import { explainJs } from '../explain'
import { judge } from '../judge'
import type { ProgramResult, Runner } from '../types'
import { hostProgram } from '../worker-host'

/** Число строк скрипта перед первой строкой ученика. */
const OFFSET = prelude.split('\n').length + 1

export interface JsResult extends ProgramResult { line?: number; syntax?: boolean }

export function buildScript(code: string, harness?: string): string {
  return `${prelude}\n__stackstep(${harness !== undefined}, async () => {\n${code}\n${harness ?? ''}\n})`
}

/** Заменяет адреса blob-скрипта номерами строк ученика и убирает служебные кадры стека. */
export function mapStack(text: string, lineCount: number, offset = OFFSET): { text: string; line?: number } {
  let first: number | undefined
  const lines = text.split('\n').flatMap(l => {
    const m = /blob:[^\s)]*?:(\d+):(\d+)/.exec(l)
    if (!m) return [l]
    const line = Number(m[1]) - offset
    if (line < 1) return []
    if (line > lineCount) return [l.replace(m[0], 'проверка')]
    first ??= line
    return [l.replace(m[0], `строка ${line}:${m[2]}`)]
  })
  return { text: lines.join('\n'), line: first }
}

async function execute(code: string, harness: string | undefined, signal?: AbortSignal): Promise<JsResult> {
  const lineCount = code.split('\n').length
  const url = URL.createObjectURL(new Blob([buildScript(code, harness)], { type: 'text/javascript' }))
  let syntaxLine: number | undefined
  let syntax = false
  try {
    const r = await hostProgram(new Worker(url), {
      signal,
      onScriptError: e => {
        syntax = true
        const line = e.lineno - OFFSET
        if (line >= 1 && line <= lineCount) syntaxLine = line
        return e.message.replace(/^Uncaught /, '')
      },
    })
    const stderr = mapStack(r.stderr, lineCount)
    return { ...r, stdout: mapStack(r.stdout, lineCount).text, stderr: stderr.text, line: syntax ? syntaxLine : stderr.line, syntax }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export const runner: Runner = {
  load: () => Promise.resolve(),
  run: (request, opts = {}) => judge(request, opts, harness => Promise.resolve(async () => {
    const result = await execute(request.code, harness, opts.signal)
    return { result, problem: explainJs(result) }
  })),
}
