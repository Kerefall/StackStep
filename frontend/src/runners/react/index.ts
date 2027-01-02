import { explainLimit } from '../explain'
import { judge } from '../judge'
import type { Problem, ProgramResult, Runner } from '../types'
import { hostProgram } from '../worker-host'
import { buildScript, compile, mapMarks, mapStack } from './compile'
import { loadManifest } from './manifest'

async function execute(js: string, harness: string | undefined, lineCount: number, signal?: AbortSignal) {
  const { worker } = await loadManifest()
  // Код ученика — часть скрипта воркера: eval запрещён CSP.
  const script = buildScript(`importScripts(${JSON.stringify(new URL(worker, location.origin).href)})`, js, harness)
  const url = URL.createObjectURL(new Blob([script], { type: 'text/javascript' }))
  try {
    const r = await hostProgram(new Worker(url), { signal })
    const { text, line } = mapStack(r.stderr, lineCount)
    return { result: { ...r, stdout: mapMarks(r.stdout, lineCount), stderr: text.trim() }, line }
  } finally {
    URL.revokeObjectURL(url)
  }
}

function explain(r: ProgramResult, line?: number): Problem | undefined {
  const limit = explainLimit(r)
  if (limit) return limit
  return r.exitCode === 0 ? undefined : { kind: 'runtime', title: 'Ошибка во время выполнения', text: r.stderr || 'Компонент не запустился.', line }
}

export const runner: Runner = {
  load: async () => { await loadManifest() },
  run: (request, opts = {}) => judge(request, opts, async harness => {
    const main = compile(request.code)
    if ('error' in main) return { kind: 'compile', title: 'Код не компилируется', text: main.error, line: main.line }
    const test = harness === undefined ? undefined : compile(harness)
    if (test && 'error' in test) return { kind: 'compile', title: 'Тест задачи не компилируется', text: test.error }
    const lineCount = request.code.split('\n').length
    return async () => {
      const { result, line } = await execute(main.js, test?.js, lineCount, opts.signal)
      return { result, problem: explain(result, line) }
    }
  }),
}
