// Общая логика проверок stdout и harness. Подходит любому языку, который запускает программу с stdin и stdout.
import { RunnerUnavailable, type Problem, type ProgramResult, type Report, type RunOptions, type RunRequest, type TestResult } from './types'
import { harnessVerdict, stdoutPassed } from './verdict'

export type Execute = (stdin: string) => Promise<{ result: ProgramResult; problem?: Problem }>

/** prepare компилирует код (вместе с harness, если он есть) и возвращает функцию запуска либо ошибку компиляции. */
export async function judge(
  { mode, task, stdin }: RunRequest, opts: RunOptions, prepare: (harness: string | undefined) => Promise<Execute | Problem>,
): Promise<Report> {
  const c = task.check
  if (c.kind !== 'stdout' && c.kind !== 'harness') throw new RunnerUnavailable('Задача настроена неверно: вид проверки не подходит языку.')
  const report: Report = { mode, passed: false, tests: [], output: '', ms: 0 }
  const exec = await prepare(mode === 'check' && c.kind === 'harness' ? c.code : undefined)
  if (typeof exec !== 'function') return { ...report, problem: exec }

  if (mode === 'run') {
    opts.onStatus?.({ phase: 'run', index: 1, count: 1 })
    const { result, problem } = await exec(stdin ?? '')
    return { ...report, output: result.stdout + (problem ? '' : result.stderr), problem, ms: result.ms }
  }
  if (c.kind === 'harness') {
    opts.onStatus?.({ phase: 'run', index: 1, count: 1 })
    const { result, problem } = await exec('')
    const v = harnessVerdict(result)
    const silent: Problem = { kind: 'runtime', title: 'Проверка не запустилась', text: 'Программа завершилась раньше, чем начались тесты.' }
    return { ...report, passed: v.passed, tests: v.tests, output: v.output, ms: result.ms, problem: problem ?? (v.tests.length ? undefined : silent) }
  }
  const tests: TestResult[] = []
  let ms = 0
  for (const [i, t] of c.tests.entries()) {
    opts.onStatus?.({ phase: 'run', index: i + 1, count: c.tests.length })
    const { result, problem } = await exec(t.stdin ?? '')
    ms += result.ms
    if (problem?.kind === 'compile') return { ...report, problem, ms }
    tests.push({ name: t.name, passed: stdoutPassed(result, t.expected), stdin: t.stdin, expected: t.expected, actual: result.stdout, problem })
    // Следующие тесты, скорее всего, зависнут так же.
    if (result.outcome !== 'exit') break
  }
  return { ...report, tests, ms, passed: tests.length > 0 && tests.length === c.tests.length && tests.every(t => t.passed) }
}
