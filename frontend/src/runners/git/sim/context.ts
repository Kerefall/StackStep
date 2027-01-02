import { GitError, type Repo, type Worktree } from './repo.ts'
import type { State } from './state.ts'

export interface Io {
  cwd: string
  /** Текст heredoc или конвейера. */
  stdin: string | null
  out(text: string): void
  err(text: string): void
  /** Выполняет строку оболочки (хуки, exec, bisect run). */
  shell(script: string, args?: string[], cwd?: string, hook?: { stdin: string | null }): number
  env: Record<string, string>
}
export interface Ctx extends Io { s: State; repo: Repo; wt: Worktree }

export type Opts = Record<string, string[] | undefined>
export interface Parsed { opts: Opts; args: string[]; paths: string[] | null; has(name: string): boolean; val(name: string): string | undefined }

/**
 * Разбор параметров. Спецификация — слова через пробел: `m|message=` требует значение,
 * `a|all` — флаг, `color=?` — значение только через `=`. Имя в результате — последнее в группе.
 */
export function parseArgs(cmd: string, argv: string[], spec: string, number?: string): Parsed {
  const known = new Map<string, { name: string; kind: 'flag' | 'value' | 'maybe' }>()
  for (const word of spec.split(/\s+/).filter(Boolean)) {
    const kind = word.endsWith('=?') ? 'maybe' : word.endsWith('=') ? 'value' : 'flag'
    const names = word.replace(/=\??$/, '').split('|')
    for (const n of names) known.set(n, { name: names.at(-1)!, kind })
  }
  const opts: Opts = {}, args: string[] = []
  let paths: string[] | null = null
  const put = (n: string, v: string) => { (opts[n] ??= []).push(v) }
  const unknown = (o: string): GitError =>
    new GitError(`error: неизвестный или не поддерживаемый симулятором параметр «${o}» команды git ${cmd}. Проверьте написание; поддерживаемые: ${[...new Set([...known.keys()])].map(k => k.length === 1 ? `-${k}` : `--${k}`).join(' ')}`, 129)
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!
    if (a === '--') { paths = argv.slice(i + 1); break }
    if (a.startsWith('--')) {
      const eq = a.indexOf('='), key = a.slice(2, eq < 0 ? undefined : eq)
      let k = known.get(key)
      if (!k) {
        const similar = new Set([...known].filter(([n]) => n.length > 1 && n.startsWith(key)).map(([, v]) => v))
        if (similar.size === 1 && key.length > 2) k = [...similar][0]!
      }
      if (!k) throw unknown(a)
      if (k.kind === 'flag') {
        if (eq >= 0) throw new GitError(`error: option \`${key}' takes no value`, 129)
        put(k.name, '')
      } else if (eq >= 0) put(k.name, a.slice(eq + 1))
      else if (k.kind === 'maybe') put(k.name, '')
      else {
        if (i + 1 >= argv.length) throw new GitError(`error: option \`${key}' requires a value`, 129)
        put(k.name, argv[++i]!)
      }
    } else if (a.startsWith('-') && a.length > 1) {
      if (number && /^-\d+$/.test(a)) { put(number, a.slice(1)); continue }
      for (let j = 1; j < a.length; j++) {
        const k = known.get(a[j]!)
        if (!k) throw unknown(`-${a[j]!}`)
        if (k.kind === 'flag') { put(k.name, ''); continue }
        const rest = a.slice(j + 1)
        if (rest) put(k.name, rest)
        else if (k.kind === 'maybe') put(k.name, '')
        else {
          if (i + 1 >= argv.length) throw new GitError(`error: switch \`${a[j]!}' requires a value`, 129)
          put(k.name, argv[++i]!)
        }
        break
      }
    } else args.push(a)
  }
  return { opts, args, paths, has: n => opts[n] !== undefined, val: n => opts[n]?.at(-1) }
}
