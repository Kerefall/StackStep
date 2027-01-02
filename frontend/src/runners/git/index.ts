import { RunnerUnavailable, type Report, type Runner } from '../types'
import type { Checked } from './engine'
import { Host, Timeout } from './host'
import type { Condition } from './sim'

export const runner: Runner = {
  load: () => Promise.resolve(),
  async run({ mode, task, code }, opts = {}) {
    const c = task.check
    if (c.kind !== 'git') throw new RunnerUnavailable('Задача настроена неверно: для Git нужна проверка репозитория.')
    opts.onStatus?.({ phase: 'run', index: 1, count: 1 })
    const started = performance.now()
    const host = new Host()
    const report: Report = { mode, passed: false, tests: [], output: '', ms: 0 }
    try {
      const verify = mode === 'check' ? c.verify as Condition[] : []
      const r = await host.call<Checked>({ type: 'check', setup: c.setup, code, verify }, { signal: opts.signal })
      if (r.setupErrors.length) throw new RunnerUnavailable(`Задача настроена неверно: ${r.setupErrors[0]!}`)
      const ms = performance.now() - started
      if (mode === 'run') return { ...report, output: r.output, ms }
      return { ...report, tests: r.results, passed: r.results.length > 0 && r.results.every(t => t.passed), ms }
    } catch (e) {
      if (!(e instanceof Timeout)) throw e
      return { ...report, problem: { kind: 'timeout', title: 'Команды выполнялись слишком долго', text: 'Остановлено через 10 секунд. Нажмите «Начать заново».' }, ms: performance.now() - started }
    } finally {
      host.dispose()
    }
  },
}
