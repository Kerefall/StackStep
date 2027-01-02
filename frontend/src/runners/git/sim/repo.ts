// Модель данных git: объекты, ссылки, индекс, настройки.
import type { MemFS } from './fs.ts'
import { basename, byteLength, cmp, concat, dirname, globToRegExp, inside, sha1, utf8 } from './util.ts'

export interface Person { name: string; email: string; time: number; zone: string }
export interface Entry { mode: string; hash: string }
/** Дерево коммита, развёрнутое в «путь → файл». */
export type Flat = Map<string, Entry>
export interface Commit { type: 'commit'; tree: string; parents: string[]; author: Person; committer: Person; message: string }
export interface Blob { type: 'blob'; data: string }
export interface Tree { type: 'tree'; entries: (Entry & { name: string })[] }
export interface Tag { type: 'tag'; object: string; objectType: string; tag: string; tagger: Person; message: string }
export type GitObject = Commit | Blob | Tree | Tag

export const ZERO = '0'.repeat(40)
export const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'

/** Ошибка команды git: печатается в stderr, код завершения — `code`. */
export class GitError extends Error {
  code: number
  constructor(message: string, code = 128) { super(message); this.code = code }
}
export const fatal = (m: string): GitError => new GitError(`fatal: ${m}`)
export const unsupported = (what: string): GitError =>
  new GitError(`Симулятор StackStep не поддерживает ${what}. В настоящем git это работает; для задания достаточно других команд (список — git help).`, 129)

const person = (p: Person): string => `${p.name} <${p.email}> ${p.time} ${p.zone}`

export class ObjectStore {
  map = new Map<string, GitObject>()
  private blobs = new Map<string, string>()
  private flats = new Map<string, Flat>()

  static body(o: GitObject): Uint8Array {
    if (o.type === 'blob') return utf8(o.data)
    if (o.type === 'tree') {
      return concat(o.entries.flatMap(e => [utf8(`${e.mode.replace(/^0/, '')} ${e.name}\0`), Uint8Array.from(e.hash.match(/../g)!, h => parseInt(h, 16))]))
    }
    if (o.type === 'tag') return utf8(`object ${o.object}\ntype ${o.objectType}\ntag ${o.tag}\ntagger ${person(o.tagger)}\n\n${o.message}`)
    return utf8(`tree ${o.tree}\n${o.parents.map(p => `parent ${p}\n`).join('')}author ${person(o.author)}\ncommitter ${person(o.committer)}\n\n${o.message}`)
  }
  put(o: GitObject): string {
    const body = ObjectStore.body(o)
    const hash = sha1(concat([utf8(`${o.type} ${body.length}\0`), body]))
    if (!this.map.has(hash)) this.map.set(hash, o)
    return hash
  }
  blob(data: string): string {
    let h = this.blobs.get(data)
    if (!h) { h = this.put({ type: 'blob', data }); this.blobs.set(data, h) }
    return h
  }
  text(hash: string | undefined): string {
    const o = hash ? this.map.get(hash) : undefined
    return o?.type === 'blob' ? o.data : ''
  }
  commit(hash: string): Commit {
    const o = this.map.get(hash)
    if (o?.type !== 'commit') throw fatal(`bad object ${hash}`)
    return o
  }
  /** Снимает оболочку аннотированных тегов. */
  peel(hash: string): string {
    let h = hash
    for (let o = this.map.get(h); o?.type === 'tag'; o = this.map.get(h)) h = o.object
    return h
  }
  flat(tree: string): Flat {
    let f = this.flats.get(tree)
    if (!f) {
      f = new Map()
      const o = this.map.get(tree)
      if (o?.type === 'tree') {
        for (const e of o.entries) {
          if (e.mode === '040000') for (const [p, x] of this.flat(e.hash)) f.set(`${e.name}/${p}`, x)
          else f.set(e.name, { mode: e.mode, hash: e.hash })
        }
      }
      f = new Map([...f].sort((a, b) => cmp(a[0], b[0])))
      this.flats.set(tree, f)
    }
    return f
  }
  /** Файлы коммита; для отсутствующего коммита — пусто. */
  files(commit: string | null): Flat { return commit ? this.flat(this.commit(commit).tree) : new Map() }

  tree(files: Flat): string {
    const own: Tree['entries'] = [], sub = new Map<string, Flat>()
    for (const [p, e] of files) {
      const i = p.indexOf('/')
      if (i < 0) own.push({ name: p, mode: e.mode, hash: e.hash })
      else {
        const d = p.slice(0, i)
        if (!sub.has(d)) sub.set(d, new Map())
        sub.get(d)!.set(p.slice(i + 1), e)
      }
    }
    for (const [name, f] of sub) own.push({ name, mode: '040000', hash: this.tree(f) })
    const key = (e: { name: string; mode: string }) => e.mode === '040000' ? `${e.name}/` : e.name
    return this.put({ type: 'tree', entries: own.sort((a, b) => cmp(key(a), key(b))) })
  }
  size(hash: string): number { const o = this.map.get(hash); return o ? ObjectStore.body(o).length : 0 }
}

/** Файл настроек: секции по порядку, как в `.git/config`. */
export class Config {
  sections: { name: string; sub?: string; items: [string, string][] }[] = []

  private static split(key: string): { name: string; sub?: string; item: string } {
    const a = key.indexOf('.'), b = key.lastIndexOf('.')
    if (a < 0) throw new GitError(`error: key does not contain a section: ${key}`, 1)
    const s = { name: key.slice(0, a).toLowerCase(), item: key.slice(b + 1).toLowerCase() }
    return a === b ? s : { ...s, sub: key.slice(a + 1, b) }
  }
  getAll(key: string): string[] {
    const k = Config.split(key)
    return this.sections.filter(s => s.name === k.name && s.sub === k.sub).flatMap(s => s.items.filter(i => i[0].toLowerCase() === k.item).map(i => i[1]))
  }
  get(key: string): string | undefined { return this.getAll(key).at(-1) }
  set(key: string, value: string, add = false): void {
    const k = Config.split(key)
    const own = this.sections.filter(s => s.name === k.name && s.sub === k.sub)
    const item = add ? undefined : own.flatMap(s => s.items).findLast(i => i[0].toLowerCase() === k.item)
    if (item) { item[1] = value; return }
    let s = own.at(-1)
    if (!s) { s = { name: k.name, ...(k.sub === undefined ? {} : { sub: k.sub }), items: [] }; this.sections.push(s) }
    s.items.push([key.slice(key.lastIndexOf('.') + 1), value])
  }
  unset(key: string): boolean {
    const k = Config.split(key)
    let found = false
    for (const s of this.sections) {
      if (s.name !== k.name || s.sub !== k.sub) continue
      const rest = s.items.filter(i => i[0].toLowerCase() !== k.item)
      found ||= rest.length < s.items.length
      s.items = rest
    }
    this.sections = this.sections.filter(s => s.items.length)
    return found
  }
  removeSection(name: string, sub?: string): void { this.sections = this.sections.filter(s => s.name !== name || s.sub !== sub) }
  entries(): [string, string][] {
    return this.sections.flatMap(s => s.items.map(([k, v]): [string, string] => [`${s.name}.${s.sub === undefined ? '' : `${s.sub}.`}${k.toLowerCase()}`, v]))
  }
  toString(): string {
    return this.sections.map(s => `[${s.name}${s.sub === undefined ? '' : ` "${s.sub}"`}]\n${s.items.map(([k, v]) =>
      `\t${k} = ${/[#;]|^\s|\s$/.test(v) ? `"${v.replace(/["\\]/g, '\\$&')}"` : v.replace(/["\\]/g, '\\$&')}\n`).join('')}`).join('')
  }
  static parse(text: string): Config {
    const c = new Config()
    let prefix = ''
    for (const raw of text.split('\n')) {
      const line = raw.trim()
      if (!line || /^[#;]/.test(line)) continue
      const sec = /^\[\s*([\w.-]+)(?:\s+"((?:[^"\\]|\\.)*)")?\s*\]$/.exec(line)
      if (sec) { prefix = sec[2] === undefined ? `${sec[1]}.` : `${sec[1]}.${sec[2]}.`; continue }
      const kv = /^([\w-]+)\s*(?:=\s*(.*))?$/.exec(line)
      if (!kv || !prefix) throw fatal('bad config line in file .git/config')
      c.set(prefix + kv[1]!, (kv[2] ?? 'true').replace(/^"(.*)"$/, '$1').replace(/\\(.)/g, '$1'), true)
    }
    return c
  }
}

export interface LogEntry { old: string; new: string; who: Person; message: string }
export interface Stages { 1?: Entry; 2?: Entry; 3?: Entry }
export interface TodoItem { action: string; hash?: string; arg?: string }

export interface RebaseState {
  kind: 'rebase'; interactive: boolean; headName: string | null; origHead: string; onto: string; ontoName: string
  todo: TodoItem[]; done: TodoItem[]; total: number
  /** Коммит, на котором остановились: конфликт или edit. */
  stopped?: { hash: string; item: TodoItem; amend: boolean }
  /** Сообщения коммитов, собираемых squash/fixup. */
  squash: string[] | null
  autostash?: string
}
export interface PickState { kind: 'cherry-pick' | 'revert'; origHead: string; todo: string[]; current: string | null; opts: { x: boolean; mainline?: number; noCommit: boolean } }
export type Sequence = RebaseState | PickState

export interface Bisect { start: string; bad: string | null; good: string[]; skip: string[]; log: string[]; terms: [string, string]; done: boolean }

export interface Worktree {
  id: string
  root: string
  gitDir: string
  /** `ref: refs/heads/main` или хеш. */
  head: string
  index: Flat
  conflicts: Map<string, Stages>
  /** `git add -N`: пути без содержимого в индексе. */
  intent: Set<string>
  log: LogEntry[]
  mergeHeads: string[]
  mergeMsg: string | null
  /** Слияние не должно стать fast-forward: `merge --no-ff` запоминает это до коммита. */
  sequence: Sequence | null
  bisect: Bisect | null
  origHead: string | null
  fetchHead: string[]
}

export function newWorktree(id: string, root: string, gitDir: string, head: string): Worktree {
  return {
    id, root, gitDir, head, index: new Map(), conflicts: new Map(), intent: new Set(), log: [], mergeHeads: [], mergeMsg: null,
    sequence: null, bisect: null, origHead: null, fetchHead: [],
  }
}

export class Repo {
  gitDir: string
  bare: boolean
  refs = new Map<string, string>()
  symrefs = new Map<string, string>()
  logs = new Map<string, LogEntry[]>()
  config = new Config()
  trees: Worktree[]
  store: ObjectStore
  constructor(gitDir: string, root: string, bare: boolean, branch: string, store: ObjectStore) {
    this.gitDir = gitDir
    this.bare = bare
    this.store = store
    this.trees = [newWorktree('', root, gitDir, `ref: refs/heads/${branch}`)]
  }
  get main(): Worktree { return this.trees[0]! }

  ref(name: string): string | undefined { return this.refs.get(this.symrefs.get(name) ?? name) }
  list(prefix: string): string[] { return [...this.refs.keys(), ...this.symrefs.keys()].filter(r => r.startsWith(prefix)).sort() }
  remotes(): string[] { return [...new Set(this.config.sections.filter(s => s.name === 'remote' && s.sub !== undefined).map(s => s.sub!))].sort() }
}

export const headRef = (wt: Worktree): string | null => wt.head.startsWith('ref: ') ? wt.head.slice(5) : null
export const headBranch = (wt: Worktree): string | null => headRef(wt)?.replace(/^refs\/heads\//, '') ?? null
export const headHash = (repo: Repo, wt: Worktree): string | null => {
  const r = headRef(wt)
  return r ? repo.refs.get(r) ?? null : wt.head
}
export const shortRef = (r: string): string => r.replace(/^refs\/(heads|tags|remotes)\//, '').replace(/^refs\//, '')

// --- .gitignore ---

interface IgnoreRule { dir: string; re: RegExp; negate: boolean; dirOnly: boolean; source: string; line: number; text: string }

function parseIgnore(text: string, dir: string, source: string): IgnoreRule[] {
  return text.split('\n').flatMap((raw, i): IgnoreRule[] => {
    let line = raw.replace(/\r$/, '')
    if (!line.trim() || line.startsWith('#')) return []
    line = line.replace(/(?<!\\)\s+$/, '')
    const negate = line.startsWith('!')
    if (negate) line = line.slice(1)
    const dirOnly = line.endsWith('/')
    if (dirOnly) line = line.slice(0, -1)
    const anchored = line.includes('/')
    const glob = line.replace(/^\//, '')
    return [{ dir, re: globToRegExp(anchored ? glob : `**/${glob}`), negate, dirOnly, source, line: i + 1, text: raw.trimEnd() }]
  })
}

export class Ignore {
  private rules: IgnoreRule[] = []
  private cache = new Map<string, IgnoreRule | null>()
  constructor(fs: MemFS, wt: Worktree, repo: Repo, excludesFile?: string) {
    if (excludesFile) this.rules.push(...parseIgnore(fs.read(excludesFile) ?? '', '', excludesFile))
    this.rules.push(...parseIgnore(fs.read(`${repo.gitDir}/info/exclude`) ?? '', '', '.git/info/exclude'))
    const files = [...fs.files.keys()].filter(f => basename(f) === '.gitignore' && inside(f, wt.root)).sort((a, b) => a.split('/').length - b.split('/').length)
    for (const f of files) {
      const rel = f.slice(wt.root.length + 1)
      this.rules.push(...parseIgnore(fs.read(f)!, dirname(rel), rel))
    }
  }
  private own(path: string, isDir: boolean): IgnoreRule | null {
    for (let i = this.rules.length - 1; i >= 0; i--) {
      const r = this.rules[i]!
      if (r.dirOnly && !isDir) continue
      if (r.dir && !path.startsWith(`${r.dir}/`)) continue
      if (r.re.test(r.dir ? path.slice(r.dir.length + 1) : path)) return r
    }
    return null
  }
  /** Правило, из-за которого путь игнорируется. Внутрь игнорируемой папки исключения `!` не действуют. */
  rule(path: string, isDir = false): IgnoreRule | null {
    const key = `${path}${isDir ? '/' : ''}`
    let r = this.cache.get(key)
    if (r !== undefined) return r
    const parent = dirname(path)
    const up = parent ? this.rule(parent, true) : null
    r = up && !up.negate ? up : this.own(path, isDir)
    this.cache.set(key, r)
    return r
  }
  ignored(path: string, isDir = false): boolean { const r = this.rule(path, isDir); return !!r && !r.negate }
}

// --- Сравнение деревьев ---

export interface FileChange { status: 'A' | 'D' | 'M' | 'R' | 'C' | 'T'; path: string; from?: string; score?: number; a?: Entry; b?: Entry }

function similarity(a: string, b: string): number {
  const max = Math.max(byteLength(a), byteLength(b))
  if (!max) return 0
  const chunks = (s: string) => {
    const m = new Map<string, number>()
    for (const l of s.match(/[^\n]{0,63}\n|[^\n]{1,64}/g) ?? []) m.set(l, (m.get(l) ?? 0) + byteLength(l))
    return m
  }
  const x = chunks(a), y = chunks(b)
  let common = 0
  for (const [l, n] of x) common += Math.min(n, y.get(l) ?? 0)
  return Math.floor(common * 100 / max)
}

export function compareFiles(store: ObjectStore, a: Flat, b: Flat, renames = true): FileChange[] {
  let out: FileChange[] = []
  for (const [p, x] of a) {
    const y = b.get(p)
    if (!y) out.push({ status: 'D', path: p, a: x })
    else if (x.hash !== y.hash || x.mode !== y.mode) out.push({ status: 'M', path: p, a: x, b: y })
  }
  for (const [p, y] of b) if (!a.has(p)) out.push({ status: 'A', path: p, b: y })
  if (renames) {
    const dels = out.filter(c => c.status === 'D' && c.a!.mode !== '160000'), adds = out.filter(c => c.status === 'A' && c.b!.mode !== '160000')
    const pairs: { d: FileChange; n: FileChange; score: number; name: number }[] = []
    for (const d of dels) for (const n of adds) {
      const score = d.a!.hash === n.b!.hash ? 100 : Math.min(99, similarity(store.text(d.a!.hash), store.text(n.b!.hash)))
      if (score >= 50) pairs.push({ d, n, score, name: Number(basename(d.path) === basename(n.path)) })
    }
    pairs.sort((x, y) => y.score - x.score || y.name - x.name || cmp(x.n.path, y.n.path) || cmp(x.d.path, y.d.path))
    const used = new Set<FileChange>()
    for (const { d, n, score } of pairs) {
      if (used.has(d) || used.has(n)) continue
      used.add(d).add(n)
      out.push({ status: 'R', path: n.path, from: d.path, score, a: d.a!, b: n.b! })
    }
    out = out.filter(c => !used.has(c))
  }
  return out.sort((x, y) => cmp(x.path, y.path))
}
