// console с форматированием как в Node: от него зависит сравнение вывода.
import * as nodeInspect from 'node-inspect-extracted'

type Api = {
  inspect: (v: unknown, opts?: object) => string
  format: (...args: unknown[]) => string
}
const { inspect, format } = nodeInspect as unknown as Api
export { inspect }

/** В Firefox и Safari stack не содержит текста ошибки, в отличие от V8. */
export function errorText(e: unknown): string {
  if (!(e instanceof Error)) return `Uncaught ${inspect(e)}`
  const stack = typeof e.stack === 'string' ? e.stack : ''
  return stack.includes(e.message) ? inspect(e) : `${e.name}: ${e.message}\n${stack}`.trimEnd()
}

const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Extended_Pictographic}/u
const getStringWidth = (s: string) => [...s].reduce((n, c) => n + (WIDE.test(c) ? 2 : 1), 0)

const isPrimitive = (v: unknown) => v === null || (typeof v !== 'object' && typeof v !== 'function')

export function table(data: unknown, columns?: string[]): string | null {
  if (data === null || typeof data !== 'object') return null
  const cell = (v: unknown) => inspect(v, {
    maxArrayLength: 3, breakLength: Infinity,
    depth: !isPrimitive(v) && !Array.isArray(v) && Object.keys(v as object).length > 2 ? -1 : 0,
  })
  const iterable = data instanceof Map || data instanceof Set
  const indexName = iterable ? '(iteration index)' : '(index)'
  let head: string[], rows: string[][]
  if (data instanceof Map) {
    head = [indexName, 'Key', 'Values']
    rows = [...data].map(([k, v], i) => [String(i), cell(k), cell(v)])
  } else {
    const entries: [string, unknown][] = data instanceof Set ? [...data].map((v, i) => [String(i), v]) : Object.entries(data)
    const keys = columns ? [...columns] : []
    const hasValues = entries.some(([, v]) => isPrimitive(v))
    if (!columns) for (const [, v] of entries) if (!isPrimitive(v)) for (const k of Object.keys(v as object)) if (!keys.includes(k)) keys.push(k)
    head = [indexName, ...keys, ...(hasValues ? ['Values'] : [])]
    rows = entries.map(([i, v]) => [
      i,
      ...keys.map(k => !isPrimitive(v) && Object.hasOwn(v as object, k) ? cell((v as Record<string, unknown>)[k]) : ''),
      ...(hasValues ? [isPrimitive(v) ? cell(v) : ''] : []),
    ])
  }
  const widths = head.map((h, i) => Math.max(getStringWidth(h), ...rows.map(r => getStringWidth(r[i]!))) + 2)
  const line = (l: string, m: string, r: string) => l + widths.map(w => '─'.repeat(w)).join(m) + r
  const row = (cells: string[]) => `│${cells.map((c, i) => ` ${c}${' '.repeat(widths[i]! - getStringWidth(c) - 1)}`).join('│')}│`
  return [line('┌', '┬', '┐'), row(head), line('├', '┼', '┤'), ...rows.map(row), line('└', '┴', '┘')].join('\n')
}

export function createConsole(write: (fd: 1 | 2, text: string) => void) {
  let indent = ''
  const counts = new Map<string, number>()
  const timers = new Map<string, number>()
  const print = (fd: 1 | 2, text: string) => { write(fd, (indent ? text.replace(/^/gm, indent) : text) + '\n') }
  const logger = (fd: 1 | 2) => (...args: unknown[]) => {
    print(fd, format(...args.map(a => a instanceof Error && !String(a.stack).includes(a.message) ? errorText(a) : a)))
  }
  const log = logger(1), error = logger(2)
  const group = (...args: unknown[]) => { if (args.length) log(...args); indent += '  ' }
  const elapsed = (label: string) => `${label}: ${(performance.now() - (timers.get(label) ?? 0)).toFixed(3)}ms`
  return {
    log, info: log, debug: log, dirxml: log, error, warn: error,
    trace: (...args: unknown[]) => { error(...(args.length ? ['Trace:', ...args] : ['Trace'])) },
    dir: (v: unknown, opts?: object) => { print(1, inspect(v, { customInspect: false, ...opts })) },
    table: (data: unknown, columns?: string[]) => { const t = table(data, columns); if (t === null) log(data); else print(1, t) },
    assert: (ok: unknown, ...args: unknown[]) => {
      if (ok) return
      if (typeof args[0] === 'string') error(`Assertion failed: ${args[0]}`, ...args.slice(1))
      else error('Assertion failed', ...args)
    },
    group, groupCollapsed: group,
    groupEnd: () => { indent = indent.slice(2) },
    count: (label = 'default') => { const n = (counts.get(label) ?? 0) + 1; counts.set(label, n); log(`${label}: ${n}`) },
    countReset: (label = 'default') => { counts.delete(label) },
    time: (label = 'default') => { timers.set(label, performance.now()) },
    timeLog: (label = 'default', ...args: unknown[]) => { log(elapsed(label), ...args) },
    timeEnd: (label = 'default') => { log(elapsed(label)); timers.delete(label) },
    clear: () => undefined,
  }
}
