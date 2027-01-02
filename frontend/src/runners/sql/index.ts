import { RUN_TIMEOUT } from '../worker-host'
import { Cancelled, RunnerUnavailable, type Report, type Runner } from '../types'
import type { SqlRequest, SqlResponse } from './engine'

let idle: Worker | null = null

function execute(request: SqlRequest, signal?: AbortSignal): Promise<SqlResponse | { type: 'timeout' }> {
  return new Promise((resolve, reject) => {
    // Воркер без таймаутов и сбоев переиспользуется: базы данных каждый раз новые.
    const w = idle ?? new Worker(new URL('./sql.worker.ts', import.meta.url), { type: 'module' })
    idle = null
    const done = (reuse: boolean) => {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      w.onmessage = w.onerror = null
      if (reuse && !idle) idle = w
      else w.terminate()
    }
    const fail = (e: Error) => { done(false); reject(e) }
    const onAbort = () => { fail(new Cancelled()) }
    let timer = setTimeout(() => { fail(new RunnerUnavailable('SQLite не загрузился.')) }, 60_000)
    w.onerror = e => { e.preventDefault(); fail(new RunnerUnavailable('SQLite остановился с ошибкой.')) }
    w.onmessage = ({ data }: MessageEvent<SqlResponse | { type: 'start' } | { type: 'unavailable' }>) => {
      if (data.type === 'start') {
        clearTimeout(timer)
        timer = setTimeout(() => { done(false); resolve({ type: 'timeout' }) }, RUN_TIMEOUT)
      } else if (data.type === 'unavailable') {
        fail(new RunnerUnavailable('Не удалось загрузить SQLite. Проверьте соединение и попробуйте ещё раз.'))
      } else { done(true); resolve(data) }
    }
    if (signal?.aborted) { onAbort(); return }
    signal?.addEventListener('abort', onAbort)
    w.postMessage(request)
  })
}

export const runner: Runner = {
  async load() { await execute({ mode: 'run', setup: '', sql: 'SELECT 1', solution: '', ordered: false }) },
  async run({ mode, task, code }, opts = {}) {
    const c = task.check
    if (c.kind !== 'sql') throw new RunnerUnavailable('Задача настроена неверно: для SQL нужна проверка результата запроса.')
    opts.onStatus?.({ phase: 'run', index: 1, count: 1 })
    const started = performance.now()
    const r = await execute({ mode, setup: c.setup, sql: code, solution: task.solution, verify: c.verify, ordered: !!c.ordered }, opts.signal)
    const report: Report = { mode, passed: false, tests: [], output: '', ms: performance.now() - started }
    switch (r.type) {
      case 'timeout':
        return { ...report, problem: { kind: 'timeout', title: 'Запрос не завершился вовремя', text: 'Остановлен через 10 секунд. Проверьте условия соединения и рекурсии.' } }
      case 'broken': throw new RunnerUnavailable(`Задача настроена неверно: ${r.message}`)
      case 'error': return { ...report, problem: { kind: 'runtime', title: 'SQLite не выполнил запрос', text: r.message } }
      case 'result': return {
        ...report, passed: r.passed, table: { actual: r.actual, expected: r.expected },
        problem: r.actual ? undefined : { kind: 'no-result', title: 'Запрос выполнен, но не вернул таблицу', text: mode === 'check' ? 'Закончите решение запросом SELECT.' : 'Таблицу возвращает SELECT. Если задача меняет данные, нажмите «Проверить».' },
      }
    }
  },
}
