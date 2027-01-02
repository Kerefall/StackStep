// Состояние симулятора и общие операции над рабочей папкой, ссылками и коммитами.
import { MemFS } from './fs.ts'
import { merge3, splitLines } from './diff.ts'
import {
  Config, GitError, Ignore, ObjectStore, Repo, compareFiles, fatal, headHash, headRef, newWorktree,
  type Entry, type FileChange, type Flat, type Person, type Stages, type Worktree,
} from './repo.ts'
import { basename, cmp, dirname, inside, normalizePath, quotePath, relative } from './util.ts'

export const HOME = '/home/student'
export const START_DIR = '/home/student/project'
const ZONE = '+0300'
/** 2026-01-15 10:00 +0300 */
const START_TIME = 1768460400

/** Команде нужен редактор: в браузере откроется окно, в сценарии текст передают через heredoc. */
export class EditorNeeded extends Error {
  kind: 'message' | 'rebase' | 'file'
  text: string
  hint: string
  /** Команда сценария, которой понадобился редактор. */
  node?: object
  constructor(kind: 'message' | 'rebase' | 'file', text: string, hint: string) {
    super('Команда открывает редактор. В сценарии передайте текст через heredoc: git … <<\'EOF\'')
    this.kind = kind
    this.text = text
    this.hint = hint
  }
}

export class State {
  fs = new MemFS()
  store = new ObjectStore()
  repos = new Map<string, Repo>()
  global = new Config()
  clock = START_TIME
  env: Record<string, string> = {}

  constructor() {
    this.fs.mkdirp(START_DIR)
    this.fs.mkdirp('/tmp')
    this.fs.mkdirp('/remotes')
    this.global.set('user.name', 'Student')
    this.global.set('user.email', 'student@example.com')
    this.global.set('init.defaultBranch', 'main')
    this.syncGlobal()
  }
  syncGlobal(): void { this.fs.write(`${HOME}/.gitconfig`, this.global.toString()) }

  /** Репозиторий и рабочее дерево для папки: ближайшие вверх по дереву. */
  find(cwd: string): { repo: Repo; wt: Worktree } | null {
    for (const [k, r] of [...this.repos]) if (!this.fs.isDir(r.gitDir)) this.repos.delete(k)
    let best: { repo: Repo; wt: Worktree } | null = null, depth = -1
    for (const repo of this.repos.values()) {
      for (const wt of repo.trees) {
        const root = repo.bare && wt === repo.main ? repo.gitDir : wt.root
        if (inside(cwd, root) && root.length > depth) { best = { repo, wt }; depth = root.length }
      }
    }
    return best
  }
  init(dir: string, bare: boolean, branch?: string): Repo {
    const gitDir = bare ? dir : `${dir}/.git`
    const repo = new Repo(gitDir, bare ? '' : dir, bare, branch ?? this.global.get('init.defaultBranch') ?? 'master', this.store)
    repo.config.set('core.repositoryformatversion', '0')
    repo.config.set('core.filemode', 'true')
    repo.config.set('core.bare', String(bare))
    if (!bare) repo.config.set('core.logallrefupdates', 'true')
    this.fs.mkdirp(`${gitDir}/hooks`)
    this.fs.mkdirp(`${gitDir}/objects`)
    this.fs.mkdirp(`${gitDir}/refs/heads`)
    this.fs.mkdirp(`${gitDir}/refs/tags`)
    this.fs.write(`${gitDir}/info/exclude`, '# git ls-files --others --exclude-from=.git/info/exclude\n')
    this.repos.set(gitDir, repo)
    this.mirror(repo)
    return repo
  }
  /** Папка репозитория по адресу. https://host/x.git и git@host:x.git живут в /remotes/host/x.git. */
  locate(url: string, cwd: string): Repo | null {
    const net = /^(?:https?|ssh|git):\/\/(?:[^@/]+@)?([^/:]+)(?::\d+)?\/(.+)$/.exec(url) ?? /^(?:[\w.-]+@)([\w.-]+):(.+)$/.exec(url)
    const path = net ? `/remotes/${net[1]}/${net[2]}` : normalizePath(url.replace(/^file:\/\//, ''), cwd)
    const p = path.replace(/\/+$/, '')
    for (const c of [p, `${p}.git`, p.replace(/\.git$/, ''), `${p}/.git`]) {
      const r = this.repos.get(c)
      if (r && this.fs.isDir(c)) return r
    }
    return null
  }

  config(repo: Repo | null, key: string): string | undefined { return repo?.config.get(key) ?? this.global.get(key) }
  configBool(repo: Repo | null, key: string): boolean | undefined {
    const v = this.config(repo, key)?.toLowerCase()
    return v === undefined ? undefined : ['true', 'yes', 'on', '1'].includes(v) ? true : ['false', 'no', 'off', '0', ''].includes(v) ? false : undefined
  }
  quote(repo: Repo, p: string): string { return quotePath(p, this.configBool(repo, 'core.quotepath') !== false) }

  person(repo: Repo): Person {
    const name = this.env['GIT_AUTHOR_NAME'] ?? this.config(repo, 'user.name'), email = this.env['GIT_AUTHOR_EMAIL'] ?? this.config(repo, 'user.email')
    if (!name || !email) {
      throw new GitError(`Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account's default identity.\nOmit --global to set the identity only in this repository.\n\nfatal: ${!email ? 'unable to auto-detect email address (got \'student@stackstep.(none)\')' : 'empty ident name (for <' + email + '>) not allowed'}`)
    }
    return { name, email, time: this.clock, zone: ZONE }
  }
  private safePerson(repo: Repo): Person {
    return { name: this.config(repo, 'user.name') ?? 'student', email: this.config(repo, 'user.email') ?? 'student@stackstep', time: this.clock, zone: ZONE }
  }

  // --- Ссылки ---

  logRef(repo: Repo, ref: string, old: string | null, now: string, message: string): void {
    if (repo.bare) return
    if (!/^refs\/(heads|remotes)\/|^refs\/stash$/.test(ref)) return
    const e = { old: old ?? '0'.repeat(40), new: now, who: this.safePerson(repo), message }
    const l = repo.logs.get(ref)
    if (l) l.push(e)
    else repo.logs.set(ref, [e])
  }
  setRef(repo: Repo, ref: string, hash: string, message: string): void {
    const old = repo.refs.get(ref) ?? null
    repo.refs.set(ref, hash)
    if (old === hash && /^reset|^branch/.test(message) && !repo.logs.has(ref)) return
    this.logRef(repo, ref, old, hash, message)
  }
  deleteRef(repo: Repo, ref: string): void { repo.refs.delete(ref); repo.logs.delete(ref) }

  /** Двигает HEAD вместе с текущей веткой. */
  moveHead(repo: Repo, wt: Worktree, hash: string, message: string, branchMessage = message): void {
    const old = headHash(repo, wt), ref = headRef(wt)
    if (ref) this.setRef(repo, ref, hash, branchMessage)
    else wt.head = hash
    this.logHead(repo, wt, old, hash, message)
  }
  /** Переключает HEAD на ветку или коммит, ветки не двигаются. */
  attach(repo: Repo, wt: Worktree, head: string, message: string): void {
    const old = headHash(repo, wt)
    wt.head = head
    const now = headHash(repo, wt)
    if (now) this.logHead(repo, wt, old, now, message)
  }
  logHead(repo: Repo, wt: Worktree, old: string | null, now: string, message: string): void {
    if (!repo.bare) wt.log.push({ old: old ?? '0'.repeat(40), new: now, who: this.safePerson(repo), message })
  }

  // --- Рабочая папка ---

  entry(path: string): Entry | undefined {
    const f = this.fs.files.get(path)
    return f && { mode: f.exec ? '100755' : '100644', hash: this.store.blob(f.data) }
  }
  /** Вложенные репозитории и чужие рабочие деревья внутри `wt`. */
  nested(wt: Worktree): string[] {
    const out: string[] = []
    for (const r of this.repos.values()) for (const t of r.trees) {
      const root = r.bare && t === r.main ? '' : t.root
      if (root && root !== wt.root && inside(root, wt.root) && this.fs.isDir(root)) out.push(root.slice(wt.root.length + 1))
    }
    return out
  }
  /** Все файлы рабочей папки; вложенный репозиторий — одна запись режима 160000. */
  work(wt: Worktree): Flat {
    const out: Flat = new Map(), nested = this.nested(wt)
    const prefix = `${wt.root === '/' ? '' : wt.root}/`
    for (const p of this.fs.files.keys()) {
      if (!p.startsWith(prefix)) continue
      const rel = p.slice(prefix.length)
      if (rel === '.git' || rel.startsWith('.git/') || nested.some(n => inside(rel, n))) continue
      out.set(rel, this.entry(p)!)
    }
    for (const n of nested) {
      if (nested.some(m => m !== n && inside(n, m))) continue
      const found = this.find(`${wt.root}/${n}`)!
      const h = headHash(found.repo, found.wt)
      if (h) out.set(n, { mode: '160000', hash: h })
    }
    return new Map([...out].sort((a, b) => cmp(a[0], b[0])))
  }
  ignore(repo: Repo, wt: Worktree): Ignore {
    const f = this.config(repo, 'core.excludesFile')
    return new Ignore(this.fs, wt, repo, f && normalizePath(f.replace(/^~/, HOME), wt.root))
  }

  status(repo: Repo, wt: Worktree): { staged: FileChange[]; unstaged: FileChange[]; untracked: string[]; ignored: string[]; work: Flat } {
    const head = this.store.files(headHash(repo, wt)), work = this.work(wt)
    const index = new Map([...wt.index].filter(([p]) => !wt.conflicts.has(p) && !wt.intent.has(p)))
    const headSide = new Map([...head].filter(([p]) => !wt.conflicts.has(p)))
    const staged = compareFiles(this.store, headSide, index)
    const unstaged: FileChange[] = []
    for (const [p, e] of wt.index) {
      if (wt.conflicts.has(p)) continue
      const w = work.get(p)
      if (wt.intent.has(p)) { unstaged.push(w ? { status: 'A', path: p, b: w } : { status: 'D', path: p, a: e }); continue }
      if (!w && e.mode === '160000' && this.fs.isDir(`${wt.root}/${p}`)) continue
      if (!w) unstaged.push({ status: 'D', path: p, a: e })
      else if (w.hash !== e.hash || w.mode !== e.mode) unstaged.push({ status: 'M', path: p, a: e, b: w })
    }
    const ign = this.ignore(repo, wt)
    const untracked: string[] = [], ignored: string[] = []
    const tracked = new Set([...wt.index.keys(), ...wt.conflicts.keys()])
    const trackedDirs = new Set<string>()
    for (const p of tracked) for (let d = dirname(p); d; d = dirname(d)) trackedDirs.add(d)
    const add = (list: string[], p: string) => { if (!list.includes(p)) list.push(p) }
    for (const [p, e] of work) {
      if (tracked.has(p)) continue
      const parts = p.split('/')
      let shown = e.mode === '160000' ? `${p}/` : p, skip = ign.ignored(p, e.mode === '160000')
      for (let i = 1; i < parts.length; i++) {
        const d = parts.slice(0, i).join('/')
        if (ign.ignored(d, true)) { shown = `${d}/`; skip = true; break }
        if (!trackedDirs.has(d)) {
          // Папка без отслеживаемых файлов показывается целиком.
          const files = [...work.keys()].filter(f => inside(f, d))
          if (!skip || files.every(f => ign.ignored(f))) { shown = `${d}/`; break }
        }
      }
      add(skip ? ignored : untracked, shown)
    }
    return { staged, unstaged, untracked: untracked.sort(cmp), ignored: ignored.sort(cmp), work }
  }

  /** Записывает файл из объекта или удаляет его. */
  materialize(wt: Worktree, path: string, e: Entry | undefined): void {
    const full = `${wt.root}/${path}`
    if (!e) {
      this.fs.remove(full)
      this.fs.prune(dirname(full), wt.root)
    } else if (e.mode === '160000') this.fs.mkdirp(full)
    else {
      // Файл на месте папки и наоборот.
      for (let d = dirname(full); d !== wt.root && d !== '/'; d = dirname(d)) if (this.fs.isFile(d)) this.fs.files.delete(d)
      if (this.fs.isDir(full)) this.fs.remove(full)
      this.fs.write(full, this.store.text(e.hash), e.mode === '100755')
    }
  }
  /**
   * Переводит индекс и рабочую папку из `from` в `to`, сохраняя незакоммиченные правки в файлах,
   * которые не меняются. Иначе бросает ошибку и ничего не трогает.
   */
  switchTree(repo: Repo, wt: Worktree, from: Flat, to: Flat, verb: 'checkout' | 'merge', force = false): void {
    const changed = [...new Set([...from.keys(), ...to.keys()])].sort(cmp).filter(p => {
      const a = from.get(p), b = to.get(p)
      return a?.hash !== b?.hash || a?.mode !== b?.mode
    })
    const same = (a?: Entry, b?: Entry) => a?.hash === b?.hash && a?.mode === b?.mode
    const todo: string[] = [], dirty: string[] = [], lost: string[] = []
    if (!force) {
      const ign = this.ignore(repo, wt)
      for (const p of changed) {
        const a = from.get(p), b = to.get(p), i = wt.index.get(p), w = b?.mode === '160000' || a?.mode === '160000' ? i : this.entry(`${wt.root}/${p}`)
        if (same(i, b) && (i || !w)) continue
        if (!i && !a) {
          if (w && !same(w, b) && !ign.ignored(p)) { lost.push(p); continue }
          if (!w && this.fs.isDir(`${wt.root}/${p}`) && [...this.work(wt).keys()].some(f => f.startsWith(`${p}/`) && !wt.index.has(f))) { lost.push(p); continue }
        } else if (!same(i, a) || (w && !same(w, i))) { dirty.push(p); continue }
        todo.push(p)
      }
      const list = (ps: string[]) => ps.map(p => `\t${p}\n`).join('')
      const what = verb === 'merge' ? 'merge' : 'checkout'
      const act = verb === 'merge' ? 'merge' : 'switch branches'
      let msg = ''
      if (dirty.length) msg += `error: Your local changes to the following files would be overwritten by ${what}:\n${list(dirty)}Please commit your changes or stash them before you ${act}.\n`
      if (lost.length) msg += `error: The following untracked working tree files would be overwritten by ${what}:\n${list(lost)}Please move or remove them before you ${act}.\n`
      if (msg) throw new GitError(`${msg}Aborting`, 1)
    } else {
      for (const p of new Set([...changed, ...to.keys(), ...wt.index.keys(), ...wt.conflicts.keys()])) {
        const b = to.get(p)
        if (!same(wt.index.get(p), b) || (b?.mode !== '160000' && !same(this.entry(`${wt.root}/${p}`), b)) || wt.conflicts.has(p)) todo.push(p)
      }
    }
    for (const p of todo) if (!to.get(p)) this.materialize(wt, p, undefined)
    for (const p of todo) { const e = to.get(p); if (e) this.materialize(wt, p, e) }
    if (force) { wt.index = new Map(to); wt.conflicts.clear(); wt.intent.clear() } else {
      for (const p of todo) { const e = to.get(p); if (e) wt.index.set(p, e); else wt.index.delete(p) }
      this.sortIndex(wt)
    }
  }
  sortIndex(wt: Worktree): void { wt.index = new Map([...wt.index].sort((a, b) => cmp(a[0], b[0]))) }

  // --- История ---

  ancestors(from: (string | null | undefined)[], firstParent = false): Set<string> {
    const seen = new Set<string>(), stack = from.filter((x): x is string => !!x)
    while (stack.length) {
      const h = stack.pop()!
      if (seen.has(h)) continue
      seen.add(h)
      const p = this.store.commit(h).parents
      stack.push(...(firstParent ? p.slice(0, 1) : p))
    }
    return seen
  }
  isAncestor(a: string, b: string): boolean { return this.ancestors([b]).has(a) }
  mergeBases(a: string, b: string): string[] {
    const x = this.ancestors([a]), common = [...this.ancestors([b])].filter(h => x.has(h))
    return common.filter(h => !common.some(o => o !== h && this.isAncestor(h, o)))
      .sort((p, q) => this.store.commit(q).committer.time - this.store.commit(p).committer.time)
  }
  /** Есть ли объект у репозитория: достижим ли из его ссылок и журналов. */
  has(repo: Repo, hash: string): boolean {
    const roots = [...repo.refs.values()].map(h => this.store.peel(h)).filter(h => this.store.map.get(h)?.type === 'commit')
    for (const t of repo.trees) { const h = headHash(repo, t); if (h) roots.push(h); roots.push(...t.log.map(l => l.new)) }
    for (const l of repo.logs.values()) roots.push(...l.map(e => e.new))
    return this.ancestors(roots).has(hash)
  }
  subject(hash: string): string { return subjectOf(this.store.commit(hash).message) }
  short(hash: string): string {
    for (let n = 7; n < 40; n++) {
      const p = hash.slice(0, n)
      let hits = 0
      for (const h of this.store.map.keys()) if (h.startsWith(p)) hits++
      if (hits <= 1) return p
    }
    return hash
  }

  createCommit(repo: Repo, tree: string, parents: string[], message: string, author?: Person): string {
    const committer = this.person(repo)
    return this.store.put({ type: 'commit', tree, parents, author: author ?? committer, committer, message })
  }

  // --- Слияние деревьев ---

  mergeTrees(base: Flat, ours: Flat, theirs: Flat, labels: { ours: string; theirs: string; base?: string }, favor?: 'ours' | 'theirs'): MergeResult {
    const files: Flat = new Map(), conflicts = new Map<string, Stages>(), notes: { path: string; text: string }[] = []
    const ro = new Map(compareFiles(this.store, base, ours).filter(c => c.status === 'R').map(c => [c.from!, c.path]))
    const rt = new Map(compareFiles(this.store, base, theirs).filter(c => c.status === 'R').map(c => [c.from!, c.path]))
    interface Triple { path: string; b?: Entry; o?: Entry; t?: Entry; on: string; tn: string }
    const triples: Triple[] = [], usedO = new Set<string>(), usedT = new Set<string>(), usedB = new Set<string>()
    const same = (a?: Entry, b?: Entry) => a?.hash === b?.hash && a?.mode === b?.mode
    const note = (path: string, text: string) => { notes.push({ path, text }) }
    for (const [old, e] of base) {
      const no = ro.get(old), nt = rt.get(old)
      if (!no && !nt) continue
      usedB.add(old)
      if (no && nt && no !== nt) {
        note(old, `CONFLICT (rename/rename): ${old} renamed to ${no} in ${labels.ours} and to ${nt} in ${labels.theirs}.`)
        const o = ours.get(no)!, t = theirs.get(nt)!
        const m = this.mergeBlobs(e, o, t, { ours: `${labels.ours}:${no}`, theirs: `${labels.theirs}:${nt}` }, favor)
        conflicts.set(old, { 1: e })
        conflicts.set(no, { 2: o })
        conflicts.set(nt, { 3: t })
        files.set(no, m.entry)
        files.set(nt, m.entry)
        usedO.add(no); usedT.add(nt)
        continue
      }
      const path = (no ?? nt)!
      const o = no ? ours.get(no) : ours.get(old), t = nt ? theirs.get(nt) : theirs.get(old)
      usedO.add(no ?? old); usedT.add(nt ?? old)
      if (!o || !t) {
        const [gone, kept, entry] = !o ? [labels.ours, labels.theirs, t!] : [labels.theirs, labels.ours, o]
        note(path, `CONFLICT (rename/delete): ${old} renamed to ${path} in ${kept}, but deleted in ${gone}.`)
        if (entry.hash !== e.hash) note(path, `CONFLICT (modify/delete): ${path} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${path} left in tree.`)
        files.set(path, entry)
        conflicts.set(path, { 1: e, ...(o ? { 2: o } : { 3: t! }) })
        continue
      }
      triples.push({ path, b: e, o, t, on: no ?? old, tn: nt ?? old })
    }
    for (const p of new Set([...base.keys(), ...ours.keys(), ...theirs.keys()])) {
      const b = usedB.has(p) ? undefined : base.get(p), o = usedO.has(p) ? undefined : ours.get(p), t = usedT.has(p) ? undefined : theirs.get(p)
      if (b || o || t) triples.push({ path: p, ...(b && { b }), ...(o && { o }), ...(t && { t }), on: p, tn: p })
    }
    for (const { path, b, o, t, on, tn } of triples) {
      if (files.has(path)) throw new GitError(`Симулятор StackStep не умеет сливать такое сочетание переименований: ${path}.`, 129)
      if (same(o, t)) { if (o) files.set(path, o); continue }
      if (same(b, o)) { if (t) files.set(path, t); continue }
      if (same(b, t)) { if (o) files.set(path, o); continue }
      if (!o || !t) {
        const [gone, kept, entry] = !o ? [labels.ours, labels.theirs, t!] : [labels.theirs, labels.ours, o]
        note(path, `CONFLICT (modify/delete): ${path} deleted in ${gone} and modified in ${kept}.  Version ${kept} of ${path} left in tree.`)
        files.set(path, entry)
        conflicts.set(path, { ...(b && { 1: b }), ...(o && { 2: o }), ...(t && { 3: t }) })
        continue
      }
      const m = this.mergeBlobs(b, o, t, on === tn ? labels : { ours: `${labels.ours}:${on}`, theirs: `${labels.theirs}:${tn}` }, favor)
      if (o.mode !== '160000' && (o.hash !== t.hash) && !(b && (b.hash === o.hash || b.hash === t.hash))) note(path, `Auto-merging ${path}`)
      files.set(path, m.entry)
      if (m.conflict) {
        note(path, `CONFLICT (${o.mode === '160000' ? 'submodule' : b ? 'content' : 'add/add'}): Merge conflict in ${path}`)
        conflicts.set(path, { ...(b && { 1: b }), 2: o, 3: t })
      }
    }
    const names = [...files.keys()].sort(cmp)
    for (const p of names) for (let d = dirname(p); d; d = dirname(d)) {
      if (files.has(d)) throw new GitError(`Симулятор StackStep не умеет сливать конфликт «файл/папка»: ${d}.`, 129)
    }
    return {
      files: new Map(names.map(p => [p, files.get(p)!])), conflicts,
      messages: notes.map((n, i) => ({ ...n, i })).sort((a, b) => cmp(a.path, b.path) || a.i - b.i).map(n => n.text),
    }
  }
  private mergeBlobs(b: Entry | undefined, o: Entry, t: Entry, labels: { ours: string; theirs: string }, favor?: 'ours' | 'theirs'): { entry: Entry; conflict: boolean } {
    const mode = b && b.mode === o.mode ? t.mode : o.mode
    if (o.hash === t.hash || b?.hash === t.hash) return { entry: { mode, hash: o.hash }, conflict: false }
    if (b?.hash === o.hash) return { entry: { mode, hash: t.hash }, conflict: false }
    if (o.mode === '160000' || t.mode === '160000') return { entry: o, conflict: true }
    const m = merge3(this.store.text(b?.hash), this.store.text(o.hash), this.store.text(t.hash), labels, favor)
    return { entry: { mode, hash: this.store.blob(m.text) }, conflict: m.conflicts > 0 }
  }
  /** База слияния; при нескольких базах они сначала сливаются между собой. */
  baseFiles(a: string, b: string): Flat {
    const bases = this.mergeBases(a, b).reverse()
    if (!bases.length) return new Map()
    let files = this.store.files(bases[0]!)
    for (let i = 1; i < bases.length; i++) {
      files = this.mergeTrees(this.baseFiles(bases[0]!, bases[i]!), files, this.store.files(bases[i]!), { ours: 'Temporary merge branch 1', theirs: 'Temporary merge branch 2' }).files
    }
    return files
  }
  /** Кладёт результат слияния в индекс и рабочую папку. */
  applyMerge(repo: Repo, wt: Worktree, ours: Flat, m: MergeResult): void {
    this.switchTree(repo, wt, ours, m.files, 'merge')
    for (const [p, s] of m.conflicts) { wt.conflicts.set(p, s); wt.index.delete(p) }
  }

  /** Копия служебных данных в файлах `.git`, чтобы их можно было посмотреть. */
  mirror(repo: Repo): void {
    const { fs } = this, d = repo.gitDir
    for (const f of [...fs.files.keys()]) {
      if (!inside(f, d)) continue
      const rel = f.slice(d.length + 1)
      if (!/^(hooks|info|modules|worktrees)\//.test(rel)) fs.files.delete(f)
    }
    const w = (p: string, s: string) => { fs.write(`${d}/${p}`, s) }
    w('HEAD', `${repo.main.head}\n`)
    w('config', repo.config.toString())
    w('description', "Unnamed repository; edit this file 'description' to name the repository.\n")
    for (const [r, h] of repo.refs) w(r, `${h}\n`)
    for (const [r, t] of repo.symrefs) w(r, `ref: ${t}\n`)
    const wt = repo.main
    const log = (l: typeof wt.log) => l.map(e => `${e.old} ${e.new} ${e.who.name} <${e.who.email}> ${e.who.time} ${e.who.zone}\t${e.message}\n`).join('')
    if (wt.log.length) w('logs/HEAD', log(wt.log))
    for (const [r, l] of repo.logs) w(`logs/${r}`, log(l))
    if (wt.origHead) w('ORIG_HEAD', `${wt.origHead}\n`)
    if (wt.mergeHeads.length) w('MERGE_HEAD', wt.mergeHeads.map(h => `${h}\n`).join(''))
    if (wt.mergeMsg !== null) w('MERGE_MSG', wt.mergeMsg)
    if (!repo.bare && (wt.index.size || wt.conflicts.size)) w('index', '(двоичный файл: смотрите git ls-files --stage)\n')
    const own = new Set<string>()
    const visit = (h: string) => {
      if (own.has(h)) return
      const o = this.store.map.get(h)
      if (!o) return
      own.add(h)
      if (o.type === 'commit') [o.tree, ...o.parents].forEach(visit)
      else if (o.type === 'tree') o.entries.forEach(e => { visit(e.hash) })
      else if (o.type === 'tag') visit(o.object)
    }
    for (const h of repo.refs.values()) visit(h)
    for (const t of repo.trees) { for (const e of t.log) visit(e.new); for (const e of t.index.values()) visit(e.hash) }
    for (const h of own) w(`objects/${h.slice(0, 2)}/${h.slice(2)}`, '(сжатый объект: смотрите git cat-file -p)\n')
  }

  addWorktree(repo: Repo, path: string, head: string): Worktree {
    let id = basename(path)
    for (let i = 1; repo.trees.some(t => t.id === id); i++) id = `${basename(path)}${i}`
    const wt = newWorktree(id, path, `${repo.gitDir}/worktrees/${id}`, head)
    repo.trees.push(wt)
    this.fs.mkdirp(path)
    this.fs.write(`${wt.gitDir}/gitdir`, `${path}/.git\n`)
    this.fs.write(`${path}/.git`, `gitdir: ${wt.gitDir}\n`)
    return wt
  }
}

export interface MergeResult { files: Flat; conflicts: Map<string, Stages>; messages: string[] }

export const subjectOf = (message: string): string => (message.split(/\n\s*\n/)[0] ?? '').trim().replace(/\s*\n\s*/g, ' ')
/** Чистит сообщение коммита так же, как git: комментарии, хвостовые пробелы, лишние пустые строки. */
export function cleanMessage(text: string, comments = false): string {
  const lines = text.split('\n').filter(l => !comments || !l.startsWith('#')).map(l => l.trimEnd())
  const s = lines.join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '')
  return s && `${s}\n`
}
export const relPath = (wt: Worktree, cwd: string, p: string): string => relative(cwd, `${wt.root}/${p}`) + (p.endsWith('/') ? '/' : '')
export { splitLines }
export { fatal }
