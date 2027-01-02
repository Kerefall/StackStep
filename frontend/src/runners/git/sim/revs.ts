// Разбор ревизий (HEAD~2, main@{1}, a..b) и обход истории.
import type { Ctx } from './context.ts'
import { GitError, fatal, headBranch, headHash, unsupported, type Flat, type Repo, type Worktree } from './repo.ts'
import type { State } from './state.ts'
import { cmp, globToRegExp, normalizePath } from './util.ts'

type Where = Pick<Ctx, 's' | 'repo' | 'wt'>

export function fullRef(repo: Repo, name: string): string | null {
  for (const r of [name, `refs/${name}`, `refs/tags/${name}`, `refs/heads/${name}`, `refs/remotes/${name}`, `refs/remotes/${name}/HEAD`]) {
    if (r.startsWith('refs/') && repo.ref(r)) return repo.symrefs.get(r) ?? r
  }
  return null
}

export function upstreamOf(s: State, repo: Repo, branch: string): { remote: string; merge: string; ref: string; short: string } | null {
  const remote = s.config(repo, `branch.${branch}.remote`), merge = s.config(repo, `branch.${branch}.merge`)
  if (!remote || !merge) return null
  const b = merge.replace(/^refs\/heads\//, '')
  return remote === '.' ? { remote, merge, ref: merge, short: b } : { remote, merge, ref: `refs/remotes/${remote}/${b}`, short: `${remote}/${b}` }
}

const special = (w: Where, name: string): string | null | undefined => {
  const seq = w.wt.sequence
  switch (name) {
    case 'HEAD': case '@': return headHash(w.repo, w.wt)
    case 'ORIG_HEAD': return w.wt.origHead
    case 'MERGE_HEAD': return w.wt.mergeHeads[0] ?? null
    case 'FETCH_HEAD': return w.wt.fetchHead[0] ?? null
    case 'CHERRY_PICK_HEAD': return seq?.kind === 'cherry-pick' ? seq.current : null
    case 'REVERT_HEAD': return seq?.kind === 'revert' ? seq.current : null
    case 'REBASE_HEAD': return seq?.kind === 'rebase' ? seq.stopped?.hash ?? null : null
    default: return undefined
  }
}

/** Хеш объекта или null. Теги не раскрываются. */
export function resolve(w: Where, spec: string): string | null {
  const { s, repo, wt } = w
  const text = /^:\/(.+)$/.exec(spec)
  if (text) {
    const re = new RegExp(text[1]!)
    return walk(w, { include: [...repo.refs.values(), headHash(repo, wt)].filter((h): h is string => !!h).map(h => s.store.peel(h)) }).find(h => re.test(s.store.commit(h).message)) ?? null
  }
  const colon = spec.indexOf(':')
  if (colon >= 0) {
    const rev = spec.slice(0, colon)
    let path = spec.slice(colon + 1)
    if (!rev) {
      const st = /^([0-3]):(.*)$/.exec(path)
      if (st) path = st[2]!
      const c = wt.conflicts.get(path)
      return (st && st[1] !== '0' ? c?.[Number(st[1]) as 1 | 2 | 3] : wt.index.get(path))?.hash ?? null
    }
    const h = resolve(w, rev)
    if (!h) return null
    const files = s.store.files(s.store.peel(h))
    path = path.replace(/^\.\//, '').replace(/\/$/, '')
    if (!path) return s.store.commit(s.store.peel(h)).tree
    const f = files.get(path)
    if (f) return f.hash
    const sub: Flat = new Map([...files].filter(([p]) => p.startsWith(`${path}/`)).map(([p, e]) => [p.slice(path.length + 1), e]))
    return sub.size ? s.store.tree(sub) : null
  }
  const m = /^(.*?)((?:~\d*|\^\d*|\^\{[^}]*\}|@\{[^}]*\})*)$/s.exec(spec)!
  const base = m[1]!, ops = m[2]!.match(/~\d*|\^\{[^}]*\}|\^\d*|@\{[^}]*\}/g) ?? []
  let h: string | null = null
  let name = base || 'HEAD'
  const sp = special(w, name)
  if (sp !== undefined) h = sp
  else {
    const ref = fullRef(repo, name)
    if (ref) { h = repo.refs.get(ref)!; name = ref } else if (/^[0-9a-f]{4,40}$/.test(name)) {
      const hits = [...s.store.map.keys()].filter(k => k.startsWith(name))
      const commits = hits.filter(k => s.store.map.get(k)!.type === 'commit')
      if (hits.length === 1) h = hits[0]!
      else if (commits.length === 1) h = commits[0]!
      else if (hits.length) throw new GitError(`error: short object ID ${name} is ambiguous\nfatal: ambiguous argument '${spec}': unknown revision or path not in the working tree.`)
    }
  }
  for (const op of ops) {
    if (op.startsWith('@{')) {
      const arg = op.slice(2, -1)
      const branch = base && base !== 'HEAD' && base !== '@' ? name.replace(/^refs\/heads\//, '') : headBranch(wt)
      if (/^-\d+$/.test(arg)) {
        const prev = previousBranch(wt, Number(arg.slice(1)))
        h = prev ? resolve(w, prev) : null
      } else if (/^\d+$/.test(arg)) {
        const log = !base && branch ? repo.logs.get(`refs/heads/${branch}`) ?? [] : base === 'HEAD' || base === '@' ? wt.log : repo.logs.get(name) ?? []
        const n = Number(arg)
        if (n === 0 && h) continue
        const e = log[log.length - 1 - n]
        if (e) h = e.new
        else if (n === log.length && log[0] && !/^0+$/.test(log[0].old)) h = log[0].old
        else throw fatal(`log for '${base || branch || 'HEAD'}' only has ${log.length} entries`)
      } else if (/^(u|upstream|push)$/i.test(arg)) {
        const up = branch ? upstreamOf(s, repo, branch) : null
        if (!up) throw fatal(`no upstream configured for branch '${branch}'`)
        h = repo.ref(up.ref) ?? null
      } else throw unsupported(`запись ${op}`)
    } else if (!h) return null
    else if (op.startsWith('~')) {
      h = s.store.peel(h)
      for (let n = op.length > 1 ? Number(op.slice(1)) : 1; n > 0 && h; n--) h = s.store.commit(h).parents[0] ?? null
    } else if (op === '^{}' || op === '^{commit}') h = s.store.peel(h)
    else if (op === '^{tree}') h = s.store.commit(s.store.peel(h)).tree
    else if (op === '^{}') h = s.store.peel(h)
    else if (op.startsWith('^{')) throw unsupported(`запись ${op}`)
    else {
      h = s.store.peel(h)
      const n = op.length > 1 ? Number(op.slice(1)) : 1
      if (n) h = s.store.commit(h).parents[n - 1] ?? null
    }
  }
  return h
}

/** Имя ветки (или хеш), с которой переключались n раз назад. */
export function previousBranch(wt: Worktree, n: number): string | null {
  const moves = wt.log.filter(l => l.message.startsWith('checkout: moving from ')).map(l => /^checkout: moving from (\S+) to /.exec(l.message)![1]!)
  return moves[moves.length - n] ?? null
}

export const badRev = (spec: string): GitError =>
  fatal(`ambiguous argument '${spec}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`)

export function commitOf(w: Where, spec: string, error?: () => Error): string {
  const h = resolve(w, spec)
  const c = h && w.s.store.peel(h)
  if (!c || w.s.store.map.get(c)?.type !== 'commit') throw error?.() ?? badRev(spec)
  return c
}

export interface WalkOptions {
  include: string[]; exclude?: string[]; firstParent?: boolean; topo?: boolean
  /** Оставляет коммиты, меняющие эти пути, и упрощает историю как git. */
  match?: (path: string) => boolean
  /** Заполняется родителями после упрощения: нужно графу. */
  parents?: Map<string, string[]>
}

export function walk(w: Where, o: WalkOptions): string[] {
  const { store } = w.s
  const hidden = w.s.ancestors(o.exclude ?? [])
  const parentsOf = (h: string) => { const p = store.commit(h).parents; return o.firstParent ? p.slice(0, 1) : p }
  const simplified = new Map<string, { parents: string[]; shown: boolean }>()
  const simplify = (h: string) => {
    let r = simplified.get(h)
    if (r) return r
    const parents = parentsOf(h)
    if (!o.match) r = { parents, shown: true }
    else {
      const files = store.files(h)
      const pick = (f: Flat) => [...f].filter(([p]) => o.match!(p)).map(([p, e]) => `${p}\0${e.hash}${e.mode}`).join('\n')
      const own = pick(files)
      const same = parents.filter(p => pick(store.files(p)) === own)
      if (!parents.length) r = { parents, shown: own !== '' }
      else if (same.length) r = { parents: [same[0]!], shown: false }
      else r = { parents, shown: true }
    }
    simplified.set(h, r)
    return r
  }
  const seen = new Set<string>(), queue: { h: string; time: number; n: number }[] = []
  let n = 0
  const push = (h: string) => {
    if (seen.has(h) || hidden.has(h)) return
    seen.add(h)
    queue.push({ h, time: store.commit(h).committer.time, n: n++ })
  }
  o.include.forEach(push)
  let order: string[] = []
  while (queue.length) {
    queue.sort((a, b) => b.time - a.time || a.n - b.n)
    const { h } = queue.shift()!
    order.push(h)
    simplify(h).parents.forEach(push)
  }
  if (o.match) {
    const real = (h: string): string | null => {
      for (let x: string | undefined = h; x; x = simplify(x).parents[0]) {
        if (hidden.has(x)) return null
        if (simplify(x).shown) return x
      }
      return null
    }
    order = order.filter(h => simplify(h).shown)
    for (const h of order) o.parents?.set(h, [...new Set(simplify(h).parents.map(real).filter((p): p is string => !!p))])
  } else for (const h of order) o.parents?.set(h, simplify(h).parents.filter(p => !hidden.has(p)))
  if (o.topo) {
    const list = new Set(order), degree = new Map(order.map(h => [h, 0]))
    const parents = (h: string) => (o.parents?.get(h) ?? simplify(h).parents).filter(p => list.has(p))
    for (const h of order) for (const p of parents(h)) degree.set(p, degree.get(p)! + 1)
    const stack = order.filter(h => !degree.get(h)).reverse()
    const out: string[] = []
    while (stack.length) {
      const h = stack.pop()!
      out.push(h)
      for (const p of parents(h)) {
        degree.set(p, degree.get(p)! - 1)
        if (!degree.get(p)) stack.push(p)
      }
    }
    order = out
  }
  return order
}

/** Разбирает `a b ^c a..b a...b --all` в наборы для обхода. Пути возвращаются отдельно. */
export function parseRange(w: Where & { cwd: string }, args: string[], paths: string[] | null, all: { all?: boolean; branches?: boolean; tags?: boolean; remotes?: boolean } = {}): { include: string[]; exclude: string[]; paths: string[]; explicit: boolean; symmetric?: [string, string] } {
  const include: string[] = [], exclude: string[] = [], rest: string[] = []
  const { repo, wt, s } = w
  let symmetric: [string, string] | undefined, explicit = false
  for (const a of args) {
    const range = /^(.*?)(\.{2,3})(.*)$/.exec(a)
    if (!rest.length && range && a !== '..' && !a.includes('/../') && !a.startsWith('../')) {
      const x = commitOf(w, range[1] || 'HEAD', () => badRev(a)), y = commitOf(w, range[3] || 'HEAD', () => badRev(a))
      include.push(...(range[2] === '..' ? [y] : [x, y]))
      exclude.push(...(range[2] === '..' ? [x] : s.mergeBases(x, y)))
      if (range[2] === '...') symmetric = [x, y]
      explicit = true
      continue
    }
    if (!rest.length && a.startsWith('^') && a.length > 1) { exclude.push(commitOf(w, a.slice(1))); explicit = true; continue }
    const h = rest.length ? null : resolve(w, a)
    if (h) { include.push(commitOf(w, a)); explicit = true; continue }
    const full = normalizePath(a, w.cwd), rel = full.slice(wt.root.length + 1)
    if (paths || !(s.fs.exists(full) || a.includes('*') || wt.index.has(rel))) throw badRev(a)
    rest.push(a)
  }
  const refs = (prefix: string) => repo.list(prefix).map(r => s.store.peel(repo.ref(r)!))
  if (all.all) { include.push(...refs('refs/').filter(h => s.store.map.get(h)?.type === 'commit')); const h = headHash(repo, wt); if (h) include.push(h); explicit = true }
  if (all.branches) { include.push(...refs('refs/heads/')); explicit = true }
  if (all.tags) { include.push(...refs('refs/tags/')); explicit = true }
  if (all.remotes) { include.push(...refs('refs/remotes/')); explicit = true }
  if (!include.length && !(explicit && exclude.length === 0)) {
    const h = headHash(repo, wt)
    if (!h) throw fatal(`your current branch '${headBranch(wt)}' does not have any commits yet`)
    include.push(h)
  }
  return { include, exclude, paths: paths ?? rest, explicit, ...(symmetric && { symmetric }) }
}

/** Фильтр путей: файл, папка или шаблон; `:!x` исключает. */
export function pathMatcher(w: { wt: Worktree; cwd: string }, specs: string[]): (path: string) => boolean {
  const one = (spec: string) => {
    const top = spec.startsWith(':/')
    const full = normalizePath(top ? spec.slice(2) || '.' : spec, top ? w.wt.root : w.cwd)
    if (full !== w.wt.root && !full.startsWith(`${w.wt.root}/`)) throw fatal(`${spec}: '${spec}' is outside repository at '${w.wt.root}'`)
    const rel = full.slice(w.wt.root.length + 1)
    if (!rel) return () => true
    const re = /[*?[]/.test(rel) ? globToRegExp(rel, false) : null
    return (p: string) => p === rel || p.startsWith(`${rel}/`) || (re?.test(p) ?? false)
  }
  const neg = specs.filter(x => /^:[!^]/.test(x)).map(x => one(x.slice(2))), pos = specs.filter(x => !/^:[!^]/.test(x)).map(one)
  return p => (!pos.length || pos.some(f => f(p))) && !neg.some(f => f(p))
}
export { cmp }
