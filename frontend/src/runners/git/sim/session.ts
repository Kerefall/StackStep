// Сеанс терминала: оболочка, запуск git и журнал команд.
import { add, clean, commit, mv, reset, restore, rm, stash, status, tag } from './basic.ts'
import type { Ctx, Io } from './context.ts'
import { bisect, branch, checkout, merge, pick, rebase, switchCommand } from './history.ts'
import { SyntaxProblem, parseScript, type Node, type Redirect, type Word } from './parser.ts'
import { clone, config, fetch, plumbing, pull, push, reflog, remote, submodule, worktree } from './remote.ts'
import { Config, GitError, fatal, unsupported } from './repo.ts'
import { DIFF_SPEC, LOG_SPEC, blameCommand, diffCommand, logCommand, showCommand } from './show.ts'
import { EditorNeeded, HOME, START_DIR, State } from './state.ts'
import { parseArgs } from './context.ts'
import { basename, byteLength, dirname, globToRegExp, inside, posixRegExp, RegexError } from './util.ts'

export interface Chunk { fd: 1 | 2; text: string }
export interface EditorRequest { kind: 'message' | 'rebase' | 'file'; text: string; hint: string; title: string; command: string }
export interface RunResult { input: string; chunks: Chunk[]; code: number; clear?: boolean; editor?: EditorRequest; incomplete?: boolean }

class Exit extends Error { code: number; constructor(code: number) { super('exit'); this.code = code } }

const SUPPORTED = 'init clone config status add commit log show diff branch switch checkout restore merge rebase cherry-pick revert reset stash tag remote fetch pull push rm mv clean reflog bisect blame worktree submodule rev-parse rev-list ls-files ls-tree cat-file merge-base shortlog describe hash-object symbolic-ref update-ref show-ref for-each-ref check-ignore grep help version'.split(' ')
const KNOWN = 'am annotate apply archive bundle citool commit-tree count-objects credential difftool fast-export fast-import filter-branch format-patch fsck gc gui instaweb interpret-trailers lfs maintenance mergetool notes pack-refs prune range-diff read-tree replace request-pull rerere scalar send-email sparse-checkout subtree svn var verify-commit verify-tag whatchanged write-tree'.split(' ')
const SHELL_COMMANDS = 'echo printf cat ls mkdir rm mv cp touch cd pwd head tail grep wc sort uniq sed chmod test [ true false exit export sh bash clear seq git'.split(' ')

export class Session {
  state = new State()
  cwd = START_DIR
  /** Команды ученика после setup, для условий command и output. */
  history: { input: string; output: string; code: number }[] = []
  private depth = 0
  private params: string[] = []
  private last = 0
  private vars: Record<string, string> = { HOME, USER: 'student' }
  private clearing = false

  /** Выполняет сценарий целиком. Возвращает результат каждой команды верхнего уровня. */
  script(source: string): RunResult[] {
    let list
    try { list = parseScript(source) } catch (e) {
      if (!(e instanceof SyntaxProblem)) throw e
      return [{ input: source.trim(), chunks: [{ fd: 2, text: `sh: синтаксическая ошибка: ${e.message}\n` }], code: 2, ...(e.incomplete && { incomplete: true }) }]
    }
    return list.map(c => this.top(c.text, c.node))
  }

  private top(input: string, node: Node): RunResult {
    const chunks: Chunk[] = []
    const put = (fd: 1 | 2) => (text: string) => {
      if (!text) return
      const l = chunks.at(-1)
      if (l?.fd === fd) l.text += text
      else chunks.push({ fd, text })
    }
    const io: Io = { cwd: this.cwd, stdin: null, out: put(1), err: put(2), shell: () => 0, env: {} }
    this.clearing = false
    let code: number, editor: EditorRequest | undefined
    try { code = this.exec(node, io) } catch (e) {
      if (e instanceof Exit) code = e.code
      else if (e instanceof EditorNeeded) {
        code = 1
        // Редактор открывается, если его ждёт последняя команда цепочки: heredoc из окна достанется именно ей.
        const last = tail(node)
        const simple = last === e.node && last.t === 'simple' && !last.redirects.length
        if (simple) editor = { kind: e.kind, text: e.text, hint: e.hint, title: e.kind === 'file' ? e.message : input, command: e.kind === 'file' ? `cat > ${quoteArg(e.message)}` : input }
        put(2)(e.kind === 'file' ? 'Редактор открывается только в терминале на странице. В сценарии используйте cat > файл <<\'EOF\'\n' : `${e.message}\n`)
      } else if (e instanceof RangeError) { code = 2; put(2)('sh: слишком глубокая вложенность команд\n') } else throw e
    }
    this.last = code
    const r: RunResult = { input, chunks, code, ...(this.clearing ? { clear: true } : {}), ...(editor ? { editor } : {}) }
    if (!editor) this.history.push({ input, output: chunks.map(c => c.text).join(''), code })
    return r
  }

  // --- Оболочка ---

  private exec(node: Node, io: Io): number {
    switch (node.t) {
      case 'list': { let c = 0; for (const n of node.items) { c = this.exec(n, io); this.last = c } return c }
      case 'and': { const c = this.exec(node.a, io); this.last = c; return c ? c : this.exec(node.b, io) }
      case 'or': { const c = this.exec(node.a, io); this.last = c; return c ? this.exec(node.b, io) : 0 }
      case 'if': {
        for (const [cond, body] of node.cases) if (!this.exec(cond, io)) return this.exec(body, io)
        return node.other ? this.exec(node.other, io) : 0
      }
      case 'for': {
        let c = 0
        for (const v of node.words.flatMap(w => this.expand(w, io))) { this.vars[node.name] = v; c = this.exec(node.body, io) }
        return c
      }
      case 'pipe': {
        let input = io.stdin, c = 0
        node.items.forEach((n, i) => {
          let buf = ''
          const end = i === node.items.length - 1
          c = this.exec(n, { ...io, stdin: input, out: end ? io.out : t => { buf += t } })
          input = buf
        })
        return node.not ? Number(!c) : c
      }
      case 'group': return this.redirected(node.redirects, io, i => this.exec(node.body, i))
      case 'simple': {
        const words = node.words.flatMap(w => this.expand(w, io))
        const assigns = node.assigns.map(([k, w]): [string, string] => [k, this.expand(w, io, false).join(' ')])
        if (!words.length) { for (const [k, v] of assigns) this.vars[k] = v; return this.redirected(node.redirects, io, () => 0) }
        try {
          return this.redirected(node.redirects, { ...io, env: { ...io.env, ...Object.fromEntries(assigns) } }, i => this.command(words, i))
        } catch (e) {
          // Внешняя команда перезаписывает внутреннюю (хук, alias с «!»).
          if (e instanceof EditorNeeded) e.node = node
          throw e
        }
      }
    }
  }
  private redirected(list: Redirect[], io: Io, run: (io: Io) => number): number {
    const next = { ...io }
    for (const r of list) {
      if (r.op === 'here') { next.stdin = this.expand(r.body!, io, false).join(''); continue }
      if (r.op === 'dup') { if (r.fd === 2) next.err = r.to === 1 ? next.out : next.err; else next.out = r.to === 2 ? next.err : next.out; continue }
      const name = this.expand(r.target!, io, false).join(''), path = this.state.fs.resolve(name, this.cwd)
      if (r.op === '<') {
        const t = this.state.fs.read(path)
        if (t === undefined) { io.err(`sh: ${name}: No such file or directory\n`); return 1 }
        next.stdin = t
        continue
      }
      let sink: (t: string) => void = () => undefined
      if (path !== '/dev/null') {
        const problem = this.cannotWrite(path)
        if (problem) { io.err(`sh: ${name}: ${problem}\n`); return 1 }
        if (r.op === '>' || !this.state.fs.isFile(path)) this.state.fs.write(path, '')
        sink = t => { this.state.fs.write(path, (this.state.fs.read(path) ?? '') + t) }
      }
      if (r.fd === 2) next.err = sink
      else next.out = sink
    }
    return run(next)
  }
  private cannotWrite(path: string): string | null {
    const { fs } = this.state
    if (fs.isDir(path)) return 'Is a directory'
    if (!fs.isDir(dirname(path))) return 'No such file or directory'
    return this.internal(path) ? 'служебные файлы .git в симуляторе меняются только командами git (кроме hooks/ и info/)' : null
  }
  private internal(path: string): boolean {
    for (const r of this.state.repos.values()) if (inside(path, r.gitDir) && path !== r.gitDir && !/^(hooks|info)(\/|$)/.test(path.slice(r.gitDir.length + 1))) return true
    return path === `${HOME}/.gitconfig`
  }
  private variable(name: string): string {
    if (name === '?') return String(this.last)
    if (name === '#') return String(Math.max(0, this.params.length - 1))
    if (name === '@' || name === '*') return this.params.slice(1).join(' ')
    if (/^\d$/.test(name)) return this.params[Number(name)] ?? ''
    if (name === 'PWD') return this.cwd
    return this.vars[name] ?? ''
  }
  private expand(word: Word, io: Io, split = true): string[] {
    // Собираем поля; незакавыченные подстановки делятся по пробелам.
    const fields: { text: string; glob: string; quoted: boolean }[] = []
    let cur: { text: string; glob: string; quoted: boolean } | null = null
    const push = (v: string, q: boolean) => { cur ??= { text: '', glob: '', quoted: false }; cur.text += v; cur.glob += q ? v.replace(/[*?[\]\\]/g, '\\$&') : v; cur.quoted ||= q }
    word.forEach((p, i) => {
      if (p.t === 'lit') {
        let v = p.v
        if (!i && !p.q && /^~(\/|$)/.test(v)) v = HOME + v.slice(1)
        push(v, p.q)
        return
      }
      let v: string
      if (p.t === 'var') v = this.variable(p.name)
      else { let buf = ''; this.last = this.exec(p.body, { ...io, out: t => { buf += t } }); v = buf.replace(/\n+$/, '') }
      if (p.q || !split) { push(v, true); return }
      const bits = v.split(/\s+/)
      bits.forEach((b, k) => { if (k) { if (cur) fields.push(cur); cur = null } if (b) push(b, false) })
    })
    if (cur) fields.push(cur)
    if (!split) return fields.map(f => f.text)
    return fields.flatMap(f => {
      if (!/(?<!\\)[*?[]/.test(f.glob)) return [f.text]
      const abs = f.glob.startsWith('/'), base = abs ? '/' : this.cwd
      const re = globToRegExp(abs ? f.glob.slice(1) : f.glob), prefix = base === '/' ? '/' : `${base}/`
      const hits = [...this.state.fs.files.keys(), ...this.state.fs.dirs].filter(p => p.startsWith(prefix) && p !== base).map(p => p.slice(prefix.length))
        .filter(p => re.test(p) && !(p.split('/').some(s => s.startsWith('.')) && !/(^|\/)\./.test(f.glob))).sort()
      return hits.length ? hits.map(h => abs ? `/${h}` : h) : [f.text]
    })
  }

  private command(argv: string[], io: Io): number {
    try { return this.dispatch(argv, io) } catch (e) {
      if (!(e instanceof RegexError)) throw e
      const name = argv[0]!
      io.err(`${name === 'git' ? 'fatal' : name}: ${e.message}\n`)
      return name === 'git' ? 128 : name === 'grep' ? 2 : 1
    }
  }
  private dispatch(argv: string[], io: Io): number {
    const [name, ...args] = argv as [string, ...string[]]
    if (this.depth > 40) throw new RangeError('depth')
    if (name === 'git') {
      this.depth++
      try { return this.git(args, io) } finally { this.depth-- }
    }
    const f = this.builtins[name]
    if (f) return f(args, io)
    const path = this.state.fs.resolve(name, this.cwd)
    if (name.includes('/') && this.state.fs.isFile(path)) {
      if (!this.state.fs.files.get(path)!.exec) { io.err(`sh: permission denied: ${name} (сделайте файл исполняемым: chmod +x ${name})\n`); return 126 }
      return this.sub(this.state.fs.read(path)!, [name, ...args], io)
    }
    io.err(`sh: command not found: ${name}\nВ симуляторе есть git и простые команды: ${SHELL_COMMANDS.filter(c => c !== '[' && c !== 'git').join(', ')}, nano.\n`)
    return 127
  }
  /** Вложенный сценарий: хук, файл, exec. Свои параметры и папка, exit не закрывает терминал. */
  private sub(source: string, params: string[], io: Io, cwd = this.cwd): number {
    const old = { params: this.params, cwd: this.cwd, vars: this.vars }
    this.params = params
    this.cwd = cwd
    this.vars = { ...this.vars, ...io.env }
    this.depth++
    try {
      let c = 0
      for (const n of parseScript(source)) { c = this.exec(n.node, { ...io, cwd }); this.last = c }
      return c
    } catch (e) {
      if (e instanceof Exit) return e.code
      if (e instanceof SyntaxProblem) { io.err(`sh: синтаксическая ошибка: ${e.message}\n`); return 2 }
      throw e
    } finally {
      this.depth--
      this.params = old.params
      this.cwd = old.cwd
      this.vars = old.vars
    }
  }

  private files(name: string, args: string[], io: Io, each: (text: string, file: string | null) => void): number {
    if (!args.length) { each(io.stdin ?? '', null); return 0 }
    let code = 0
    for (const a of args) {
      const p = this.state.fs.resolve(a, this.cwd), t = a === '-' ? io.stdin ?? '' : this.state.fs.read(p)
      if (t === undefined) { io.err(`${name}: ${a}: ${this.state.fs.isDir(p) ? 'Is a directory' : 'No such file or directory'}\n`); code = 1 } else each(t, a)
    }
    return code
  }

  private builtins: Record<string, (args: string[], io: Io) => number> = {
    true: () => 0,
    ':': () => 0,
    false: () => 1,
    exit: args => { throw new Exit(Number(args[0] ?? this.last) || 0) },
    clear: () => { this.clearing = true; return 0 },
    export: args => { for (const a of args) { const i = a.indexOf('='); if (i > 0) this.vars[a.slice(0, i)] = a.slice(i + 1) } return 0 },
    pwd: (_, io) => { io.out(`${this.cwd}\n`); return 0 },
    cd: (args, io) => {
      const p = args[0] === '-' ? this.vars['OLDPWD'] ?? this.cwd : this.state.fs.resolve(args[0] ?? HOME, this.cwd)
      if (!this.state.fs.isDir(p)) { io.err(`cd: ${this.state.fs.isFile(p) ? 'not a directory' : 'no such file or directory'}: ${args[0]}\n`); return 1 }
      this.vars['OLDPWD'] = this.cwd
      this.cwd = p
      return 0
    },
    echo: (args, io) => {
      let nl = true, esc = false
      const a = [...args]
      while (/^-[neE]+$/.test(a[0] ?? '')) { const f = a.shift()!; if (f.includes('n')) nl = false; if (f.includes('e')) esc = true }
      const t = a.join(' ')
      io.out((esc ? unescape(t) : t) + (nl ? '\n' : ''))
      return 0
    },
    printf: (args, io) => {
      const [fmt = '', ...rest] = args
      const f = unescape(fmt)
      do {
        io.out(f.replace(/%([sd%])/g, (_, k: string) => k === '%' ? '%' : rest.shift() ?? (k === 'd' ? '0' : '')))
      } while (rest.length && /%[sd]/.test(f))
      return 0
    },
    seq: (args, io) => { const [a, b] = args.length > 1 ? args.map(Number) : [1, Number(args[0])]; for (let i = a!; i <= b!; i++) io.out(`${i}\n`); return 0 },
    cat: (args, io) => this.files('cat', args.filter(a => a !== '-n'), io, t => { io.out(args.includes('-n') ? t.replace(/\n$/, '').split('\n').map((l, i) => `${String(i + 1).padStart(6)}\t${l}\n`).join('') : t) }),
    head: (args, io) => this.headTail('head', args, io),
    tail: (args, io) => this.headTail('tail', args, io),
    wc: (args, io) => {
      const o = flags(args), one = [...o.flags].length === 1
      return this.files('wc', o.rest, io, (t, f) => {
        const n = [t.split('\n').length - 1, t.split(/\s+/).filter(Boolean).length, byteLength(t)]
        const v = one ? [n['lwc'.indexOf([...o.flags][0]!)]!] : n
        io.out(`${v.map(k => String(k).padStart(8)).join('')}${f ? ` ${f}` : ''}\n`)
      })
    },
    sort: (args, io) => {
      const o = flags(args)
      let all = ''
      const c = this.files('sort', o.rest, io, t => { all += t && !t.endsWith('\n') ? `${t}\n` : t })
      let l = all.split('\n').slice(0, -1).sort((a, b) => o.flags.has('n') ? parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1) : a < b ? -1 : a > b ? 1 : 0)
      if (o.flags.has('r')) l.reverse()
      if (o.flags.has('u')) l = [...new Set(l)]
      io.out(l.map(x => `${x}\n`).join(''))
      return c
    },
    uniq: (args, io) => this.files('uniq', flags(args).rest, io, t => {
      const out: [string, number][] = []
      for (const l of t.replace(/\n$/, '').split('\n')) { const e = out.at(-1); if (e?.[0] === l) e[1]++; else out.push([l, 1]) }
      io.out(out.map(([l, n]) => flags(args).flags.has('c') ? `${String(n).padStart(4)} ${l}\n` : `${l}\n`).join(''))
    }),
    grep: (args, io) => {
      const o = flags(args, 'e')
      const pattern = o.values['e'] ?? o.rest.shift()
      if (pattern === undefined) { io.err('usage: grep [-civnqrEF] шаблон [файл…]\n'); return 2 }
      const flag = o.flags.has('i') ? 'i' : ''
      const re = o.flags.has('F') ? new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flag) : posixRegExp(pattern, o.flags.has('E'), flag)
      let targets = o.rest
      if (o.flags.has('r')) {
        const roots = targets.length ? targets : ['.']
        targets = roots.flatMap(r => { const p = this.state.fs.resolve(r, this.cwd); return this.state.fs.isFile(p) ? [r] : [...this.state.fs.files.keys()].filter(f => inside(f, p) && !f.includes('/.git/')).sort().map(f => `${r === '.' ? '.' : r.replace(/\/$/, '')}${f.slice(p.length)}`) })
      }
      let found = false
      const many = targets.length > 1 || o.flags.has('r')
      const code = this.files('grep', targets, io, (t, f) => {
        const hit = (t === '' ? [] : t.replace(/\n$/, '').split('\n')).map((l, i) => [l, i + 1] as const).filter(([l]) => re.test(l) !== o.flags.has('v'))
        if (hit.length) found = true
        if (o.flags.has('q')) return
        const pre = many && f ? `${f}:` : ''
        if (o.flags.has('l')) { if (hit.length) io.out(`${f}\n`) } else if (o.flags.has('c')) io.out(`${pre}${hit.length}\n`)
        else for (const [l, n] of hit) io.out(`${pre}${o.flags.has('n') ? `${n}:` : ''}${l}\n`)
      })
      return found ? 0 : code ? 2 : 1
    },
    sed: (args, io) => {
      const inPlace = args.some(a => a === '-i'), ext = args.includes('-E') || args.includes('-r'), quiet = args.includes('-n')
      const rest = args.filter(a => !/^-[iErn]$/.test(a) && a !== '-e' && a !== '')
      const script = rest.shift() ?? ''
      const sub = /^(?:(\d+)|\/((?:[^/\\]|\\.)*)\/)?\s*(?:s(.)(.*?)(?<!\\)\3(.*?)(?<!\\)\3([gip]*)|([dp]))$/s.exec(script)
      if (!sub) { io.err(`sed: в симуляторе поддерживаются только s/…/…/[gi], Nd, /шаблон/d и -n Np: «${script}»\n`); return 1 }
      const at = sub[2] === undefined ? null : posixRegExp(sub[2], ext)
      const re = sub[3] === undefined ? null : posixRegExp(sub[4]!.replaceAll(`\\${sub[3]}`, sub[3]), ext, `${sub[6]!.includes('g') ? 'g' : ''}${sub[6]!.includes('i') ? 'i' : ''}`)
      const to = (sub[5] ?? '').replaceAll(`\\${sub[3]}`, sub[3] ?? '').replace(/\$/g, '$$$$').replace(/\\(\d)/g, '$$$1').replace(/(?<!\\)&/g, '$$&').replace(/\\&/g, '&').replace(/\\n/g, '\n')
      const one = (t: string) => {
        const nl = t.endsWith('\n')
        const lines = (nl ? t.slice(0, -1) : t).split('\n').flatMap((l, i) => {
          const hit = sub[1] ? i + 1 === Number(sub[1]) : at ? at.test(l) : true
          if (re) return [hit ? l.replace(re, to) : l]
          if (sub[7] === 'd') return hit ? [] : [l]
          return quiet ? hit ? [l] : [] : hit ? [l, l] : [l]
        })
        return lines.length ? lines.join('\n') + (nl ? '\n' : '') : ''
      }
      if (!inPlace) return this.files('sed', rest, io, t => { io.out(one(t)) })
      return this.files('sed', rest, io, (t, f) => { if (f) this.state.fs.write(this.state.fs.resolve(f, this.cwd), one(t)) })
    },
    mkdir: (args, io) => {
      const o = flags(args)
      for (const a of o.rest) {
        const p = this.state.fs.resolve(a, this.cwd)
        let parent = dirname(p)
        while (!this.state.fs.exists(parent)) parent = dirname(parent)
        if (this.state.fs.isFile(parent)) { io.err(`mkdir: ${a}: Not a directory\n`); return 1 }
        if (this.state.fs.exists(p) && !(o.flags.has('p') && this.state.fs.isDir(p))) { io.err(`mkdir: ${a}: File exists\n`); return 1 }
        if (!o.flags.has('p') && !this.state.fs.isDir(dirname(p))) { io.err(`mkdir: ${dirname(a) || a}: No such file or directory\n`); return 1 }
        this.state.fs.mkdirp(p)
      }
      return 0
    },
    touch: (args, io) => {
      for (const a of args) {
        const p = this.state.fs.resolve(a, this.cwd)
        if (this.state.fs.exists(p)) continue
        const problem = this.cannotWrite(p)
        if (problem) { io.err(`touch: ${a}: ${problem}\n`); return 1 }
        this.state.fs.write(p, '')
      }
      return 0
    },
    rm: (args, io) => {
      const o = flags(args)
      let code = 0
      for (const a of o.rest) {
        const p = this.state.fs.resolve(a, this.cwd)
        if (!this.state.fs.exists(p)) { if (!o.flags.has('f')) { io.err(`rm: ${a}: No such file or directory\n`); code = 1 } continue }
        if (this.state.fs.isDir(p) && !o.flags.has('r') && !o.flags.has('R')) { io.err(`rm: ${a}: is a directory\n`); code = 1; continue }
        if (p === '/' || inside(HOME, p) || inside(this.cwd, p)) { io.err(`rm: ${a}: нельзя удалить текущую или системную папку\n`); code = 1; continue }
        if (this.internal(p)) { io.err(`rm: ${a}: служебные файлы .git в симуляторе меняются только командами git\n`); code = 1; continue }
        this.state.fs.remove(p)
      }
      return code
    },
    mv: (args, io) => this.moveCopy('mv', args, io),
    cp: (args, io) => this.moveCopy('cp', args, io),
    chmod: (args, io) => {
      const [mode, ...files] = args
      for (const a of files) {
        const f = this.state.fs.files.get(this.state.fs.resolve(a, this.cwd))
        if (!f) { io.err(`chmod: ${a}: No such file or directory\n`); return 1 }
        if (/^[ugoa]*\+x$|^[0-7]?[157][0-7][0-7]$/.test(mode ?? '')) f.exec = true
        else if (/^[ugoa]*-x$|^[0-7]?[0246][0-7][0-7]$/.test(mode ?? '')) f.exec = false
      }
      return 0
    },
    ls: (args, io) => {
      const o = flags(args), list = o.rest.length ? o.rest : ['.'], { fs } = this.state
      let code = 0
      const line = (p: string, n: string) => o.flags.has('l') ? `${fs.isDir(p) ? 'drwxr-xr-x' : fs.files.get(p)!.exec ? '-rwxr-xr-x' : '-rw-r--r--'} ${String(fs.isDir(p) ? 0 : byteLength(fs.read(p)!)).padStart(6)} ${n}` : n
      const files = list.filter(a => fs.isFile(fs.resolve(a, this.cwd)))
      for (const a of list) if (!fs.exists(fs.resolve(a, this.cwd))) { io.err(`ls: ${a}: No such file or directory\n`); code = 1 }
      for (const a of files) io.out(`${line(fs.resolve(a, this.cwd), a)}\n`)
      for (const a of list) {
        const d = fs.resolve(a, this.cwd)
        if (!fs.isDir(d)) continue
        if (list.length > 1) io.out(`${a}:\n`)
        const names = fs.list(d).filter(n => o.flags.has('a') || o.flags.has('A') || !n.startsWith('.'))
        if (o.flags.has('a')) names.unshift('.', '..')
        for (const n of names) io.out(`${line(fs.resolve(n, d), n)}\n`)
      }
      return code
    },
    test: (args, io) => this.test(args, io),
    '[': (args, io) => args.at(-1) === ']' ? this.test(args.slice(0, -1), io) : (io.err('sh: [: нет закрывающей ]\n'), 2),
    sh: (args, io) => {
      if (args[0] === '-c') return this.sub(args[1] ?? '', ['sh', ...args.slice(2)], io)
      const t = this.state.fs.read(this.state.fs.resolve(args[0] ?? '', this.cwd))
      if (t === undefined) { io.err(`sh: ${args[0] ?? ''}: No such file or directory\n`); return 127 }
      return this.sub(t, args, io)
    },
    bash: (args, io) => this.builtins['sh']!(args, io),
    nano: (args, io) => this.edit('nano', args, io),
    vim: (args, io) => this.edit('vim', args, io),
    vi: (args, io) => this.edit('vi', args, io),
    code: (args, io) => this.edit('code', args, io),
  }
  private edit(name: string, args: string[], io: Io): number {
    const a = args.find(x => !x.startsWith('-'))
    if (!a) { io.err(`${name}: укажите файл: ${name} файл\n`); return 1 }
    const p = this.state.fs.resolve(a, this.cwd), problem = this.cannotWrite(p)
    if (problem) { io.err(`${name}: ${a}: ${problem}\n`); return 1 }
    const e = new EditorNeeded('file', this.state.fs.read(p) ?? '', 'Измените файл и сохраните.')
    e.message = a
    throw e
  }
  private headTail(name: 'head' | 'tail', args: string[], io: Io): number {
    const o = flags(args.map(a => a.replace(/^-(\d+)$/, '-n$1')), 'n')
    const n = Number(o.values['n'] ?? 10)
    return this.files(name, o.rest, io, t => { const l = t.match(/[^\n]*\n|[^\n]+$/g) ?? []; io.out((name === 'head' ? l.slice(0, n) : l.slice(Math.max(0, l.length - n))).join('')) })
  }
  private moveCopy(name: 'mv' | 'cp', args: string[], io: Io): number {
    const o = flags(args), { fs } = this.state, to = o.rest.pop()
    if (to === undefined || !o.rest.length) { io.err(`usage: ${name} откуда куда\n`); return 1 }
    const dest = fs.resolve(to, this.cwd)
    for (const a of o.rest) {
      const from = fs.resolve(a, this.cwd), p = fs.isDir(dest) ? `${dest}/${basename(from)}` : dest
      const fail = (m: string) => { io.err(`${name}: ${m}\n`); return 1 }
      if (!fs.exists(from)) return fail(`${a}: No such file or directory`)
      if (!fs.isDir(dirname(p))) return fail(`${to}: No such file or directory`)
      if (this.internal(from) || this.internal(p)) return fail('служебные файлы .git в симуляторе меняются только командами git')
      if (fs.isDir(from) && [...this.state.repos.values()].some(r => inside(r.gitDir, from))) return fail('папку с репозиторием в симуляторе нельзя переместить или скопировать, используйте git clone')
      if (p === from) continue
      if (fs.isDir(from) && inside(p, from)) return fail(`${a}: нельзя поместить папку в саму себя`)
      if (name === 'cp') {
        if (fs.isDir(from) && !o.flags.has('r') && !o.flags.has('R') && !o.flags.has('a')) return fail(`${a} is a directory (not copied).`)
        fs.copy(from, p)
      } else { if (fs.isFile(p)) fs.remove(p); fs.move(from, p) }
    }
    return 0
  }
  private test(args: string[], io: Io): number {
    if (args[0] === '!') return Number(!this.test(args.slice(1), io))
    const { fs } = this.state, at = (a: string) => fs.resolve(a, this.cwd)
    const yes = (b: boolean) => b ? 0 : 1
    if (args.length <= 1) return yes(!!args[0])
    if (args.length === 2) {
      const [op, a] = args as [string, string]
      switch (op) {
        case '-e': return yes(fs.exists(at(a)))
        case '-f': return yes(fs.isFile(at(a)))
        case '-d': return yes(fs.isDir(at(a)))
        case '-s': return yes(!!fs.read(at(a)))
        case '-x': return yes(fs.isDir(at(a)) || !!fs.files.get(at(a))?.exec)
        case '-n': return yes(!!a)
        case '-z': return yes(!a)
      }
    }
    if (args.length === 3) {
      const [a, op, b] = args as [string, string, string]
      switch (op) {
        case '=': case '==': return yes(a === b)
        case '!=': return yes(a !== b)
        case '-eq': return yes(Number(a) === Number(b))
        case '-ne': return yes(Number(a) !== Number(b))
        case '-gt': return yes(Number(a) > Number(b))
        case '-ge': return yes(Number(a) >= Number(b))
        case '-lt': return yes(Number(a) < Number(b))
        case '-le': return yes(Number(a) <= Number(b))
      }
    }
    io.err('sh: test: такое условие в симуляторе не поддерживается\n')
    return 2
  }

  // --- git ---

  private git(argv: string[], io: Io): number {
    const s = this.state
    let args = argv, cwd = this.cwd
    const temp: [string, string][] = []
    try {
      for (;;) {
        const a = args[0]
        if (a === '-C') { cwd = s.fs.resolve(args[1] ?? '.', cwd); if (!s.fs.isDir(cwd)) throw fatal(`cannot change to '${args[1]}': No such file or directory`); args = args.slice(2) } else if (a === '-c') { const i = (args[1] ?? '').indexOf('='); temp.push(i < 0 ? [args[1]!, 'true'] : [args[1]!.slice(0, i), args[1]!.slice(i + 1)]); args = args.slice(2) } else if (a === '--no-pager' || a === '-P') args = args.slice(1)
        else break
      }
      if (temp.length) return this.withConfig(temp, () => this.gitCommand(args, cwd, io))
      return this.gitCommand(args, cwd, io)
    } catch (e) {
      if (e instanceof GitError) { io.err(`${e.message}\n`); return e.code }
      throw e
    }
  }
  private withConfig(items: [string, string][], run: () => number): number {
    const s = this.state, old = s.global, repo = s.find(this.cwd)?.repo
    // -c сильнее всех файлов настроек.
    const saved = repo?.config
    const overlay = (c: Config) => { const n = Config.parse(c.toString()); for (const [k, v] of items) n.set(k, v); return n }
    const before = saved?.toString()
    s.global = overlay(old)
    if (repo) repo.config = overlay(repo.config)
    const temp = repo?.config.toString()
    try { return run() } finally {
      s.global = old
      if (repo && saved) {
        // Изменения, сделанные самой командой, сохраняются.
        if (repo.config.toString() === temp) repo.config = saved
        else { for (const [k] of items) { const v = Config.parse(before!).get(k); if (v === undefined) repo.config.unset(k); else repo.config.set(k, v) } }
        s.mirror(repo)
      }
    }
  }

  private gitCommand(argv: string[], cwd: string, io: Io): number {
    const s = this.state
    const [cmd, ...args] = argv as [string | undefined, ...string[]]
    if (cmd === undefined || cmd === 'help' || cmd === '--help' || cmd === '-h') { io.out(HELP); return cmd === undefined ? 1 : 0 }
    if (cmd === 'version' || cmd === '--version' || cmd === '-v') { io.out('git version 2.50.1 (симулятор StackStep)\n'); return 0 }
    if (args.includes('--help') || (args.length === 1 && args[0] === '-h')) { io.out(`git ${cmd}: краткая справка симулятора — git help. Полная документация: https://git-scm.com/docs/git-${cmd}\n`); return 0 }
    const here = s.find(cwd)
    if (!SUPPORTED.includes(cmd)) {
      const alias = s.config(here?.repo ?? null, `alias.${cmd}`)
      if (alias !== undefined) {
        if (alias.startsWith('!')) return this.sub(`${alias.slice(1)} ${args.map(quoteArg).join(' ')}`, ['sh'], io, here?.wt.root || cwd)
        const words = parseScript(alias)[0]?.node
        if (words?.t !== 'simple') throw fatal(`bad alias.${cmd} string`)
        return this.gitCommand([...words.words.flatMap(w => this.expand(w, io)), ...args], cwd, io)
      }
      if (KNOWN.includes(cmd)) throw unsupported(`команду git ${cmd}`)
      const near = [...SUPPORTED].map(c => [c, distance(cmd!, c)] as const).filter(([, d]) => d <= 2).sort((a, b) => a[1] - b[1]).slice(0, 3)
      throw new GitError(`git: '${cmd}' is not a git command. See 'git --help'.${near.length ? `\n\nThe most similar command${near.length > 1 ? 's are' : ' is'}\n${near.map(([c]) => `\t${c}`).join('\n')}` : ''}`, 1)
    }
    s.clock += 60
    s.env = { ...this.vars, ...io.env }
    const shell: Io['shell'] = (source, params = [], dir = cwd, hook) => this.sub(source, params, hook ? { ...io, stdin: hook.stdin, out: io.err } : io, dir)
    const base = { ...io, cwd, s, shell, env: s.env }
    // Вложенные вызовы (clone и add внутри submodule) — та же команда ученика: часы не двигаются.
    const again = (a: string[], dir: string) => {
      const clock = s.clock
      try { return this.gitCommand(a, dir, io) } finally { s.clock = clock }
    }
    try {
      if (cmd === 'init') return this.init(args, cwd, io)
      if (cmd === 'clone') return clone(base, args, again)
      if (cmd === 'config') return config(base, here?.repo ?? null, args)
      if (!here) throw fatal('not a git repository (or any of the parent directories): .git')
      const x: Ctx = { ...base, repo: here.repo, wt: here.wt }
      if (here.repo.bare && here.wt === here.repo.main && ['status', 'add', 'commit', 'switch', 'checkout', 'restore', 'merge', 'rebase', 'cherry-pick', 'revert', 'stash', 'pull', 'rm', 'mv', 'clean', 'bisect', 'submodule', 'blame'].includes(cmd)) throw fatal('this operation must be run in a work tree')
      switch (cmd) {
        case 'status': return status(x, args)
        case 'add': return add(x, args)
        case 'commit': return commit(x, args)
        case 'log': return logCommand(x, parseArgs(cmd, args, LOG_SPEC, 'max-count'))
        case 'show': return showCommand(x, parseArgs(cmd, args, LOG_SPEC, 'max-count'))
        case 'diff': return diffCommand(x, parseArgs(cmd, args, `staged|cached exit-code quiet merge-base R diff-filter= ${DIFF_SPEC}`))
        case 'branch': return branch(x, args)
        case 'switch': return switchCommand(x, args)
        case 'checkout': return checkout(x, args)
        case 'restore': return restore(x, args)
        case 'merge': return merge(x, args)
        case 'rebase': return rebase(x, args)
        case 'cherry-pick': case 'revert': return pick(x, cmd, args)
        case 'reset': return reset(x, args)
        case 'stash': return stash(x, args)
        case 'tag': return tag(x, args)
        case 'remote': return remote(x, args)
        case 'fetch': return fetch(x, args)
        case 'pull': return pull(x, args)
        case 'push': return push(x, args)
        case 'rm': return rm(x, args)
        case 'mv': return mv(x, args)
        case 'clean': return clean(x, args)
        case 'reflog': return reflog(x, args)
        case 'bisect': return bisect(x, args)
        case 'blame': return blameCommand(x, parseArgs(cmd, args, 'L= s w e date='))
        case 'worktree': return worktree(x, args)
        case 'submodule': return submodule(x, args, again)
        default: return plumbing(x, cmd, args)
      }
    } finally { for (const r of s.repos.values()) if (s.fs.isDir(r.gitDir)) s.mirror(r) }
  }
  private init(argv: string[], cwd: string, io: Io): number {
    const p = parseArgs('init', argv, 'bare b|initial-branch= q|quiet'), s = this.state
    const dir = s.fs.resolve(p.args[0] ?? '.', cwd), bare = p.has('bare')
    if (s.fs.isFile(dir)) throw fatal(`cannot mkdir ${p.args[0]}: File exists`)
    s.fs.mkdirp(dir)
    const gitDir = bare ? dir : `${dir}/.git`, old = s.repos.get(gitDir)
    if (old && s.fs.isDir(gitDir)) { if (!p.has('quiet')) io.out(`Reinitialized existing Git repository in ${gitDir}/\n`); return 0 }
    s.init(dir, bare, p.val('initial-branch'))
    if (!p.has('quiet')) io.out(`Initialized empty Git repository in ${gitDir}/\n`)
    return 0
  }
}

const tail = (n: Node): Node => n.t === 'and' ? tail(n.b) : n.t === 'list' && n.items.length ? tail(n.items.at(-1)!) : n

const unescape = (s: string) => s.replace(/\\(n|t|r|\\|")/g, (_, c: string) => ({ n: '\n', t: '\t', r: '\r', '\\': '\\', '"': '"' }[c]!))
export const quoteArg = (a: string): string => /^[\w./=:@%+,~^{}-]+$/.test(a) ? a : `'${a.replace(/'/g, `'\\''`)}'`
function flags(args: string[], valued = ''): { flags: Set<string>; rest: string[]; values: Record<string, string> } {
  const out = { flags: new Set<string>(), rest: [] as string[], values: {} as Record<string, string> }
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!
    if (a === '--') { out.rest.push(...args.slice(i + 1)); break }
    if (!/^-[A-Za-z]/.test(a)) { out.rest.push(a); continue }
    for (let j = 1; j < a.length; j++) {
      if (valued.includes(a[j]!)) { out.values[a[j]!] = a.slice(j + 1) || args[++i] || ''; break }
      out.flags.add(a[j]!)
    }
  }
  return out
}
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + Number(a[i - 1] !== b[j - 1])))
    row = next
  }
  return row[b.length]!
}

const HELP = `Симулятор git StackStep. Поддерживаются:

начало        init, clone, config
изменения     status, add, commit, diff, restore, rm, mv, clean, stash
история       log, show, blame, reflog, bisect, shortlog, describe, grep
ветки         branch, switch, checkout, merge, rebase, cherry-pick, revert, reset, tag
серверы       remote, fetch, pull, push
ещё           worktree, submodule, rev-parse, rev-list, ls-files, ls-tree, cat-file, merge-base

Файлы: echo текст > файл, cat, ls, mkdir, rm, mv, cp, touch, nano файл.
`
