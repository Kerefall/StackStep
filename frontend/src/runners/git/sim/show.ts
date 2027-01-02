// Вывод: diff, --stat, log, граф истории.
import type { Ctx, Parsed } from './context.ts'
import { diffLines, formatHunks, hunks, splitLines } from './diff.ts'
import { compareFiles, fatal, headHash, headRef, shortRef, unsupported, type FileChange, type Flat, type Person } from './repo.ts'
import { badRev, commitOf, parseRange, pathMatcher, resolve, walk } from './revs.ts'
import { subjectOf, type State } from './state.ts'

// --- Даты ---

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const two = (n: number) => String(n).padStart(2, '0')
export function formatDate(p: Person, mode: string, now: number): string {
  const sign = p.zone.startsWith('-') ? -1 : 1
  const d = new Date((p.time + sign * (Number(p.zone.slice(1, 3)) * 3600 + Number(p.zone.slice(3)) * 60)) * 1000)
  const date = `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`, time = `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}`
  if (mode === 'short') return date
  if (mode === 'iso' || mode === 'iso8601') return `${date} ${time} ${p.zone}`
  if (mode === 'iso-strict') return `${date}T${time}${p.zone.slice(0, 3)}:${p.zone.slice(3)}`
  if (mode === 'unix') return String(p.time)
  if (mode === 'raw') return `${p.time} ${p.zone}`
  if (mode === 'relative') {
    const sec = now - p.time
    const unit = (n: number, u: string) => `${n} ${u}${n === 1 ? '' : 's'} ago`
    if (sec < 90) return unit(sec, 'second')
    if (sec < 5400) return unit(Math.floor((sec + 30) / 60), 'minute')
    if (sec < 129600) return unit(Math.floor((sec + 1800) / 3600), 'hour')
    return unit(Math.floor((sec + 43200) / 86400), 'day')
  }
  if (mode.startsWith('format:')) {
    const map: Record<string, string> = { Y: date.slice(0, 4), m: date.slice(5, 7), d: date.slice(8), H: time.slice(0, 2), M: time.slice(3, 5), S: time.slice(6), y: date.slice(2, 4), b: MONTHS[d.getUTCMonth()]!, a: DAYS[d.getUTCDay()]!, F: date, T: time }
    return mode.slice(7).replace(/%(.)/g, (m, c: string) => map[c] ?? m)
  }
  if (mode !== 'default') throw unsupported(`формат даты ${mode}`)
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${time} ${d.getUTCFullYear()} ${p.zone}`
}

// --- diff ---

export interface DiffOptions { stat?: boolean; nameOnly?: boolean; nameStatus?: boolean; patch?: boolean; summary?: boolean; shortstat?: boolean; numstat?: boolean; context?: number; ignoreSpace?: boolean }
export const DIFF_SPEC = 'stat name-only name-status shortstat numstat summary U|unified= p|u|patch s|no-patch no-renames M|find-renames w|ignore-all-space color=? no-color word-diff=? check no-ext-diff'
export function diffOptions(p: Parsed): DiffOptions {
  if (p.has('word-diff')) throw unsupported('--word-diff')
  if (p.has('check')) throw unsupported('diff --check')
  return {
    stat: p.has('stat'), nameOnly: p.has('name-only'), nameStatus: p.has('name-status'), shortstat: p.has('shortstat'), numstat: p.has('numstat'), summary: p.has('summary'),
    patch: p.has('patch'), ...(p.val('unified') !== undefined && { context: Number(p.val('unified')) }), ignoreSpace: p.has('ignore-all-space'),
  }
}

interface TextSource { text(path: string, side: 'a' | 'b', change: FileChange): string; short(hash: string | undefined): string; quote(p: string): string }
export const sourceOf = (x: Pick<Ctx, 's' | 'repo'>): TextSource => ({
  text: (_, side, c) => { const e = c[side]; return e?.mode === '160000' ? `Subproject commit ${e.hash}\n` : x.s.store.text(e?.hash) },
  short: h => h ? x.s.short(h) : '0000000',
  quote: p => x.s.quote(x.repo, p),
})

export function renderDiff(src: TextSource, changes: FileChange[], o: DiffOptions): string {
  let out = ''
  const q = src.quote
  if (o.nameOnly) return changes.map(c => `${q(c.path)}\n`).join('')
  if (o.nameStatus) return changes.map(c => c.status === 'R' ? `R${String(c.score).padStart(3, '0')}\t${q(c.from!)}\t${q(c.path)}\n` : `${c.status}\t${q(c.path)}\n`).join('')
  if (o.numstat) out += changes.map(c => { const [a, d] = counts(src, c); return `${a}\t${d}\t${c.from ? renameName(c.from, c.path) : q(c.path)}\n` }).join('')
  if (o.stat || o.shortstat) out += statText(src, changes, !!o.shortstat)
  if (o.summary) out += summaryText(src, changes)
  if (o.patch || !(o.stat || o.shortstat || o.numstat || o.summary)) {
    if (out) out += '\n'
    out += changes.map(c => patchText(src, c, o)).join('')
  }
  return out
}

const counts = (src: TextSource, c: FileChange): [number, number] => {
  let add = 0, del = 0
  if (c.a?.hash !== c.b?.hash) for (const x of diffLines(splitLines(src.text(c.from ?? c.path, 'a', c)), splitLines(src.text(c.path, 'b', c)))) { add += x.bLen; del += x.aLen }
  return [add, del]
}

function renameName(a: string, b: string): string {
  const x = a.split('/'), y = b.split('/')
  let pre = 0, suf = 0
  while (pre < x.length - 1 && pre < y.length - 1 && x[pre] === y[pre]) pre++
  while (suf < x.length - pre && suf < y.length - pre && x[x.length - 1 - suf] === y[y.length - 1 - suf]) suf++
  if (!pre && !suf) return `${a} => ${b}`
  const head = x.slice(0, pre).map(s => `${s}/`).join(''), tail = suf ? `/${x.slice(x.length - suf).join('/')}` : ''
  return `${head}{${x.slice(pre, x.length - suf).join('/')} => ${y.slice(pre, y.length - suf).join('/')}}${tail}`
}

function statText(src: TextSource, changes: FileChange[], short: boolean): string {
  if (!changes.length) return ''
  const rows = changes.map(c => { const [add, del] = counts(src, c); return { name: c.from ? renameName(c.from, c.path) : src.quote(c.path), add, del } })
  let out = ''
  if (!short) {
    const max = Math.max(...rows.map(r => r.add + r.del)), digits = String(max).length, width = 80
    let name = Math.max(...rows.map(r => [...r.name].length)), graph = max
    if (name + digits + 6 + graph > width) {
      const cap = Math.floor(width * 3 / 8) - digits - 6
      if (graph > cap) graph = Math.max(6, cap)
      if (name > width - digits - 6 - graph) name = width - digits - 6 - graph
      else graph = width - digits - 6 - name
    }
    const scale = (n: number) => n ? 1 + Math.floor(n * (graph - 1) / max) : 0
    for (const r of rows) {
      let { add, del } = r
      if (graph < max) {
        const total = add && del ? Math.max(2, scale(add + del)) : scale(add + del)
        if (add < del) { add = scale(add); del = total - add } else { del = scale(del); add = total - del }
      }
      let label = r.name
      if ([...label].length > name) { label = [...label].slice(-(name - 3)).join(''); const slash = label.indexOf('/'); if (slash >= 0) label = label.slice(slash); label = `...${label}` }
      out += ` ${label}${' '.repeat(name - [...label].length)} | ${String(r.add + r.del).padStart(digits)}${r.add + r.del ? ' ' : ''}${'+'.repeat(add)}${'-'.repeat(del)}\n`
    }
  }
  const add = rows.reduce((n, r) => n + r.add, 0), del = rows.reduce((n, r) => n + r.del, 0)
  const s = (n: number) => n === 1 ? '' : 's'
  return `${out} ${rows.length} file${s(rows.length)} changed${add || !del ? `, ${add} insertion${s(add)}(+)` : ''}${del || !add ? `, ${del} deletion${s(del)}(-)` : ''}\n`
}

export function summaryText(src: TextSource, changes: FileChange[]): string {
  return changes.map(c => {
    if (c.status === 'A') return ` create mode ${c.b!.mode} ${src.quote(c.path)}\n`
    if (c.status === 'D') return ` delete mode ${c.a!.mode} ${src.quote(c.path)}\n`
    if (c.status === 'R') return ` rename ${renameName(c.from!, c.path)} (${c.score}%)\n`
    return c.a!.mode !== c.b!.mode ? ` mode change ${c.a!.mode} => ${c.b!.mode} ${src.quote(c.path)}\n` : ''
  }).join('')
}

function patchText(src: TextSource, c: FileChange, o: DiffOptions): string {
  const from = c.from ?? c.path
  const side = (p: string, x: 'a' | 'b') => src.quote(`${x}/${p}`)
  let a = splitLines(src.text(from, 'a', c)), b = splitLines(src.text(c.path, 'b', c))
  let out = `diff --git ${side(from, 'a')} ${side(c.path, 'b')}\n`
  if (c.status === 'A') out += `new file mode ${c.b!.mode}\n`
  else if (c.status === 'D') out += `deleted file mode ${c.a!.mode}\n`
  else if (c.a!.mode !== c.b!.mode) out += `old mode ${c.a!.mode}\nnew mode ${c.b!.mode}\n`
  if (c.status === 'R') out += `similarity index ${c.score}%\nrename from ${src.quote(from)}\nrename to ${src.quote(c.path)}\n`
  if (c.a?.hash === c.b?.hash) return out
  if (o.ignoreSpace) {
    const key = (l: string) => l.replace(/\s+/g, '')
    const original = new Map(a.map(l => [key(l), l]))
    b = b.map(l => original.get(key(l)) ?? l)
    a = a.map(l => original.get(key(l))!)
    if (a.join('') === b.join('')) return ''
  }
  out += `index ${src.short(c.a?.hash)}..${src.short(c.b?.hash)}${c.a && c.b && c.a.mode === c.b.mode ? ` ${c.a.mode}` : ''}\n`
  const hs = hunks(a, b, o.context ?? 3)
  // Имя с пробелом git отделяет табуляцией.
  const tab = (p: string) => p.includes(' ') ? '\t' : ''
  if (hs.length) out += `--- ${c.a ? side(from, 'a') + tab(from) : '/dev/null'}\n+++ ${c.b ? side(c.path, 'b') + tab(c.path) : '/dev/null'}\n${formatHunks(hs)}`
  return out
}

/** Комбинированный diff: результат слияния против двух родителей. */
export function combinedDiff(path: string, parents: string[], result: string | null, header: string, dense: boolean): string {
  const r = splitLines(result ?? ''), n = parents.length
  const lost: { text: string; marks: string[] }[][] = Array.from({ length: r.length + 1 }, () => [])
  const added = r.map(() => Array<boolean>(n).fill(false))
  const at = parents.map(() => Array<number>(r.length + 1).fill(0))
  parents.forEach((text, k) => {
    const p = splitLines(text)
    let pi = 0, ri = 0
    for (const c of [...diffLines(p, r), { a: p.length, aLen: 0, b: r.length, bLen: 0 }]) {
      for (; ri < c.b; ri++, pi++) at[k]![ri] = pi
      at[k]![ri] = pi
      let from = 0
      for (let i = 0; i < c.aLen; i++) {
        const line = p[c.a + i]!, list = lost[c.b]!
        const hit = k ? list.findIndex((l, j) => j >= from && l.text === line && l.marks[k] === ' ') : -1
        if (hit >= 0) { list[hit]!.marks[k] = '-'; from = hit + 1 } else {
          const marks = Array<string>(n).fill(' ')
          marks[k] = '-'
          list.push({ text: line, marks })
        }
      }
      pi += c.aLen
      for (let i = 0; i < c.bLen; i++) { added[c.b + i]![k] = true; at[k]![c.b + i] = pi }
      ri = c.b + c.bLen
      at[k]![ri] = pi
    }
  })
  const touched = (i: number) => lost[i]!.length > 0 || (i < r.length && added[i]!.some(Boolean))
  const blocks: [number, number][] = []
  for (let i = 0; i <= r.length; i++) {
    if (!touched(i)) continue
    const last = blocks.at(-1)
    if (last && i - last[1] <= 6) last[1] = i
    else blocks.push([i, i])
  }
  // Сжатый вид (--cc) прячет места, где результат совпал с одним из родителей.
  const shown = blocks.filter(([x, y]) => {
    if (!dense) return true
    for (let k = 0; k < n; k++) {
      let equal = true
      for (let i = x; i <= y && equal; i++) if (lost[i]!.some(l => l.marks[k] === '-') || added[i]?.[k]) equal = false
      if (equal) return false
    }
    return true
  })
  if (!shown.length) return ''
  let out = `diff --cc ${path}\n${header}--- a/${path}\n+++ ${result === null ? '/dev/null' : `b/${path}`}\n`
  for (const [x, y] of shown) {
    const start = Math.max(0, x - 3), end = Math.min(r.length, y + 4)
    const range = (s: number, l: number) => `${s},${l}`
    let body = ''
    const len = Array<number>(n).fill(0)
    for (let i = start; i <= end; i++) {
      if (i < end || end === r.length) for (const l of lost[i]!) {
        body += `${l.marks.join('')}${l.text}${l.text.endsWith('\n') ? '' : '\n'}`
        l.marks.forEach((m, k) => { if (m === '-') len[k]!++ })
      }
      if (i >= end) break
      body += `${added[i]!.map((a, k) => { if (!a) len[k]!++; return a ? '+' : ' ' }).join('')}${r[i]!}${r[i]!.endsWith('\n') ? '' : '\n'}`
    }
    const at3 = '@'.repeat(n + 1)
    out += `${at3} ${parents.map((_, k) => `-${range(at[k]![start]! + (len[k] ? 1 : 0), len[k]!)}`).join(' ')} +${range(start + 1, end - start)} ${at3}\n${body}`
  }
  return out
}

// --- Граф истории ---

/** Рисует граф слева от `git log --graph`, по одной строке за раз. */
class Graph {
  private cols: string[] = []
  private next: string[] = []
  private mapping: number[] = []
  private commit = ''
  private parents: string[] = []
  private width = 0
  private index = 0
  private prevIndex = 0
  private layout = 0
  private edges = 0
  private prevEdges = 0
  private state: 'pad' | 'commit' | 'merge' | 'collapse' = 'pad'
  private prev: 'pad' | 'commit' | 'merge' | 'collapse' = 'pad'
  private old: number[] = []

  update(commit: string, parents: string[]): void {
    if (parents.length > 2) throw unsupported('граф для слияния трёх и более веток')
    this.commit = commit
    this.parents = parents
    this.prevIndex = this.index
    this.cols = this.next
    this.next = []
    this.mapping = Array<number>(2 * (this.cols.length + Math.max(parents.length, 1)) + 2).fill(-1)
    this.width = 0
    this.prevEdges = this.edges
    this.edges = 0
    let seen = false
    for (let i = 0; i <= this.cols.length; i++) {
      if (i === this.cols.length && seen) break
      const c = this.cols[i] ?? commit
      if (c === commit) {
        seen = true
        this.index = i
        this.layout = -1
        for (const p of parents) this.insert(p, i)
        if (!parents.length) this.width += 2
      } else this.insert(c, -1)
    }
    this.trim()
    this.state = 'commit'
  }
  private go(s: Graph['state']): void { this.prev = this.state; this.state = s }
  private trim(): void { while (this.mapping.length > 1 && this.mapping.at(-1)! < 0) this.mapping.pop() }
  private insert(commit: string, idx: number): void {
    let i = this.next.indexOf(commit)
    if (i < 0) i = this.next.push(commit) - 1
    let at: number
    if (this.parents.length > 1 && idx > -1 && this.layout === -1) {
      const dist = idx - i, shift = dist > 1 ? 2 * dist - 3 : 1
      this.layout = dist > 0 ? 0 : 1
      this.edges = this.parents.length + this.layout - 2
      at = this.width + (this.layout - 1) * shift
      this.width += 2 * this.layout
    } else if (this.edges > 0 && i === this.mapping[this.width - 2]) {
      at = this.width - 2
      this.edges = -1
    } else { at = this.width; this.width += 2 }
    this.mapping[at] = i
  }
  private settled(): boolean { return this.mapping.every((t, i) => t < 0 || t === i >> 1) }
  get finished(): boolean { return this.state === 'pad' }

  line(): string {
    let s = ''
    if (this.state === 'pad') { s = this.next.map(() => '| ').join(''); this.prev = 'pad' }
    else if (this.state === 'commit') {
      let seen = false
      for (let i = 0; i <= this.cols.length; i++) {
        if (i === this.cols.length && seen) break
        const c = this.cols[i] ?? this.commit
        if (c === this.commit) { seen = true; s += '*' }
        else if (seen && this.edges > 1) s += '\\'
        else if (seen && this.edges === 1) s += this.prev === 'merge' && this.prevEdges > 0 && this.prevIndex < i ? '\\' : '|'
        else if (this.prev === 'collapse' && this.old[2 * i + 1] === i && this.mapping[2 * i]! < i) s += '/'
        else s += '|'
        s += ' '
      }
      this.go(this.parents.length > 1 ? 'merge' : this.settled() ? 'pad' : 'collapse')
    } else if (this.state === 'merge') {
      let seen = false, parentSeen = false
      for (let i = 0; i <= this.cols.length; i++) {
        if (i === this.cols.length && seen) break
        const c = this.cols[i] ?? this.commit
        if (c === this.commit) {
          seen = true
          let k = this.layout
          this.parents.forEach((_, j) => {
            s += ['/', '|', '\\'][k]!
            if (k === 2) { if (this.edges > 0 || j < this.parents.length - 1) s += ' ' } else k++
          })
          if (this.edges === 0) s += ' '
        } else if (seen) s += this.edges > 0 ? '\\ ' : '| '
        else {
          s += '|'
          if (this.layout !== 0 || i !== this.index - 1) s += parentSeen ? '_' : ' '
        }
        if (c === this.parents[0]) parentSeen = true
      }
      this.go(this.settled() ? 'pad' : 'collapse')
    } else s = this.collapse()
    return s
  }
  private collapse(): string {
    const old = this.mapping, m = Array<number>(old.length).fill(-1)
    let edge = -1, target = -1, used = false
    const fill = (t: number, i: number) => { for (let j = t * 2 + 3; j < i - 2; j += 2) m[j] = t }
    old.forEach((t, i) => {
      if (t < 0) return
      if (t * 2 === i) m[i] = t
      else if (m[i - 1]! < 0) {
        m[i - 1] = t
        if (edge === -1) { edge = i; target = t; fill(t, i) }
      } else if (m[i - 1] !== t) {
        m[i - 2] = t
        if (edge === -1) { target = t; edge = i - 1; fill(t, i) }
      }
    })
    this.old = [...m]
    if (m.at(-1)! < 0) m.pop()
    let s = ''
    for (let i = 0; i < m.length; i++) {
      const t = m[i]!
      if (t < 0) s += ' '
      else if (t * 2 === i) s += '|'
      else if (t === target && i !== edge - 1) {
        if (i !== t * 2 + 3) m[i] = -1
        used = true
        s += '_'
      } else {
        if (used && i < edge) m[i] = -1
        s += '/'
      }
    }
    this.mapping = m
    if (this.settled()) this.go('pad')
    else this.prev = 'collapse'
    return s
  }
  pad(s: string): string { return s.padEnd(this.width) }
}

// --- log ---

export function decorations(x: Pick<Ctx, 's' | 'repo' | 'wt'>): Map<string, string[]> {
  const out = new Map<string, string[]>()
  const add = (h: string | null | undefined, name: string) => { if (h) { const l = out.get(h); if (l) l.push(name); else out.set(h, [name]) } }
  const cur = headRef(x.wt)
  const head = headHash(x.repo, x.wt)
  if (head) add(head, cur && x.repo.refs.has(cur) ? `HEAD -> ${shortRef(cur)}` : 'HEAD')
  // Порядок git: теги, удалённые, локальные — в обратном алфавитном порядке ссылок.
  for (const r of x.repo.list('refs/').reverse()) {
    if (r === cur) continue
    const h = x.s.store.peel(x.repo.ref(r)!)
    if (r === 'refs/stash') add(h, 'refs/stash')
    else if (/^refs\/(heads|remotes|tags)\//.test(r)) add(h, r.startsWith('refs/tags/') ? `tag: ${shortRef(r)}` : shortRef(r))
  }
  return out
}

export const LOG_SPEC = `oneline graph all branches tags remotes decorate=? no-decorate n|max-count= skip= author= committer= grep= i|regexp-ignore-case E|extended-regexp after|since= before|until= reverse merges no-merges first-parent follow format|pretty=? abbrev-commit no-abbrev-commit date= S= G= topo-order date-order left-right cherry-pick not g|walk-reflogs L= m c cc diff-filter= relative-date source ${DIFF_SPEC}`

function expand(x: Ctx, fmt: string, h: string, deco: string[], date: string): string {
  const { s } = x, c = s.store.commit(h)
  const body = () => c.message.split('\n').slice(subjectLines(c.message)).join('\n').replace(/^\n+/, '')
  const who = (p: Person, k: string): string => ({ n: p.name, e: p.email, d: formatDate(p, date, s.clock), r: formatDate(p, 'relative', s.clock), I: formatDate(p, 'iso-strict', s.clock), i: formatDate(p, 'iso', s.clock), s: formatDate(p, 'short', s.clock), t: String(p.time) }[k] ?? `%${k}`)
  let width = 0
  return fmt.replace(/%(C\([^)]*\)|C(?:red|green|blue|reset)|<\((\d+)[^)]*\)|x[0-9a-fA-F]{2}|a[a-zA-Z]|c[a-zA-Z]|[a-zA-Z%])/g, (all, k: string, w?: string) => {
    if (w) { width = Number(w); return '' }
    if (/^C/.test(k)) return ''
    const v = k.startsWith('x') ? String.fromCharCode(parseInt(k.slice(1), 16)) : k.length === 2 && k.startsWith('a') ? who(c.author, k[1]!) : k.length === 2 && k.startsWith('c') ? who(c.committer, k[1]!)
      : { H: h, h: s.short(h), T: c.tree, t: s.short(c.tree), P: c.parents.join(' '), p: c.parents.map(p => s.short(p)).join(' '), s: subjectOf(c.message), b: body(), B: c.message, d: deco.length ? ` (${deco.join(', ')})` : '', D: deco.join(', '), n: '\n', '%': '%', N: '' }[k]
    if (v === undefined) throw unsupported(`поле ${all} в --format`)
    const r = width ? v.padEnd(width) : v
    width = 0
    return r
  })
}
const expandTabs = (l: string) => { let out = ''; for (const c of l) out += c === '\t' ? ' '.repeat(8 - out.length % 8) : c; return out }
const subjectLines = (m: string) => { const i = m.split('\n').findIndex(l => !l.trim()); return i < 0 ? m.split('\n').length : i }

/** Заголовок и текст коммита без diff. */
function header(x: Ctx, h: string, p: Parsed, deco: string[]): string {
  const c = x.s.store.commit(h), fmt = p.val('pretty') ?? p.val('format')
  const date = p.has('relative-date') ? 'relative' : p.val('date') ?? x.s.config(x.repo, 'log.date') ?? 'default'
  const d = deco.length ? ` (${deco.join(', ')})` : ''
  if (p.has('oneline') || fmt === 'oneline') return `${p.has('oneline') && !p.has('no-abbrev-commit') ? x.s.short(h) : h}${d} ${subjectOf(c.message)}\n`
  if (fmt && !['medium', 'short', 'full', 'fuller'].includes(fmt)) {
    if (/^(email|raw|reference|mboxrd)$/.test(fmt)) throw unsupported(`--format=${fmt}`)
    return `${expand(x, fmt.replace(/^t?format:/, ''), h, deco, date)}\n`
  }
  const id = (k: string) => p.has('abbrev-commit') ? x.s.short(k) : k
  const indent = (s: string) => s.replace(/\n+$/, '').split('\n').map(l => `    ${expandTabs(l)}\n`).join('')
  const line = (label: string, v: string) => `${label.padEnd(fmt === 'fuller' ? 12 : 8)}${v}\n`
  const who = (q: Person) => `${q.name} <${q.email}>`
  return `commit ${id(h)}${d}\n${c.parents.length > 1 ? `Merge: ${c.parents.map(q => x.s.short(q)).join(' ')}\n` : ''}${line('Author:', who(c.author))}${
    fmt === 'fuller' ? line('AuthorDate:', formatDate(c.author, date, x.s.clock)) : fmt === 'short' || fmt === 'full' ? '' : line('Date:', `${formatDate(c.author, date, x.s.clock)}`)}${
    fmt === 'full' || fmt === 'fuller' ? line('Commit:', who(c.committer)) : ''}${fmt === 'fuller' ? line('CommitDate:', formatDate(c.committer, date, x.s.clock)) : ''}\n${
    indent(fmt === 'short' ? subjectOf(c.message) : c.message)}`
}

const wantsDiff = (p: Parsed) => ['stat', 'name-only', 'name-status', 'patch', 'shortstat', 'numstat', 'summary'].some(k => p.has(k))

function commitDiff(x: Ctx, h: string, p: Parsed, match: ((q: string) => boolean) | undefined, isShow: boolean): string {
  const c = x.s.store.commit(h), filter = (l: FileChange[]) => match ? l.filter(q => match(q.path) || (q.from && match(q.from))) : l
  if (c.parents.length > 1 && !p.has('m') && !p.has('first-parent')) {
    if (!isShow && !p.has('cc') && !p.has('c')) return ''
    const sides = c.parents.map(q => x.s.store.files(q)), own = x.s.store.files(h)
    const changed = filter(compareFiles(x.s.store, sides[0]!, own, false)).filter(q => sides.every(f => f.get(q.path)?.hash !== own.get(q.path)?.hash))
    const o = diffOptions(p)
    if (wantsDiff(p) && !o.patch) return renderDiff(sourceOf(x), o.stat || o.shortstat || o.numstat ? filter(compareFiles(x.s.store, sides[0]!, own)) : changed, o)
    return changed.map(q => {
      const r = own.get(q.path)
      return combinedDiff(q.path, sides.map(f => x.s.store.text(f.get(q.path)?.hash)), r ? x.s.store.text(r.hash) : null,
        `index ${sides.map(f => sourceOf(x).short(f.get(q.path)?.hash)).join(',')}..${sourceOf(x).short(r?.hash)}\n`, true)
    }).join('')
  }
  return renderDiff(sourceOf(x), filter(compareFiles(x.s.store, x.s.store.files(c.parents[0] ?? null), x.s.store.files(h), !p.has('no-renames'))), diffOptions(p))
}

function parseWhen(x: Ctx, v: string): number {
  const rel = /^(\d+|a|an|one)[. ](second|minute|hour|day|week|month|year)s?(?:[. ]ago)?$/.exec(v)
  if (rel) return x.s.clock - (Number(rel[1]) || 1) * { second: 1, minute: 60, hour: 3600, day: 86400, week: 604800, month: 2592000, year: 31536000 }[rel[2] as 'day']
  if (v === 'yesterday') return x.s.clock - 86400
  const t = Date.parse(/[+Z]/.test(v.slice(10)) ? v : `${v.length <= 10 ? `${v}T00:00:00` : v.replace(' ', 'T')}+03:00`)
  if (Number.isNaN(t)) throw unsupported(`дату «${v}»: пишите 2026-01-15, "2 days ago" или yesterday`)
  return t / 1000
}

export function logCommand(x: Ctx, p: Parsed): number {
  for (const k of ['walk-reflogs', 'L', 'left-right', 'cherry-pick', 'not', 'source']) if (p.has(k)) throw unsupported(`git log --${k}${k === 'walk-reflogs' ? ' (используйте git reflog)' : ''}`)
  const r = parseRange(x, p.args, p.paths, { all: p.has('all'), branches: p.has('branches'), tags: p.has('tags'), remotes: p.has('remotes') })
  let match = r.paths.length ? pathMatcher(x, r.paths) : undefined
  const graph = p.has('graph') ? new Graph() : null
  if (graph && p.has('reverse')) throw fatal("options '--reverse' and '--graph' cannot be used together")
  const parents = new Map<string, string[]>()
  const { s } = x
  const followed = new Map<string, string>()
  let list: string[]
  if (p.has('follow')) {
    if (r.paths.length !== 1) throw fatal('--follow requires exactly one pathspec')
    let path = [...new Set([...s.store.files(r.include[0]!).keys(), ...x.wt.index.keys()])].find(match!) ?? r.paths[0]!
    list = walk(x, { include: r.include, exclude: r.exclude }).filter(h => {
      const c = s.store.commit(h)
      if (c.parents.length > 1) return false
      const hit = compareFiles(s.store, s.store.files(c.parents[0] ?? null), s.store.files(h)).find(f => f.path === path)
      if (!hit) return false
      followed.set(h, path)
      if (hit.from) path = hit.from
      return true
    })
    match = undefined
  } else list = walk(x, { include: r.include, exclude: r.exclude, firstParent: p.has('first-parent'), topo: !!graph || p.has('topo-order'), parents, ...(match && { match }) })
  const flags = p.has('regexp-ignore-case') ? 'i' : ''
  const any = (k: string) => p.opts[k]?.map(v => new RegExp(v, flags))
  const author = any('author'), committer = any('committer'), grep = any('grep')
  const since = p.val('since'), until = p.val('until'), S = p.val('S'), G = p.val('G')
  const from = since === undefined ? null : parseWhen(x, since), to = until === undefined ? null : parseWhen(x, until)
  const filter = p.val('diff-filter')
  const filtered = list.filter(h => {
    const c = s.store.commit(h)
    if (p.has('merges') && c.parents.length < 2) return false
    if (p.has('no-merges') && c.parents.length > 1) return false
    if (author && !author.some(a => a.test(`${c.author.name} <${c.author.email}>`))) return false
    if (committer && !committer.some(a => a.test(`${c.committer.name} <${c.committer.email}>`))) return false
    if (grep && !grep.some(g => c.message.split('\n').some(l => g.test(l)))) return false
    if (from !== null && c.committer.time < from) return false
    if (to !== null && c.committer.time > to) return false
    if (S !== undefined || G !== undefined || filter) {
      if (c.parents.length > 1) return false
      const ch = compareFiles(s.store, s.store.files(c.parents[0] ?? null), s.store.files(h)).filter(f => !match || match(f.path))
      if (filter && !ch.some(f => filter.includes(f.status))) return false
      if (S !== undefined && !ch.some(f => s.store.text(f.a?.hash).split(S).length !== s.store.text(f.b?.hash).split(S).length)) return false
      if (G !== undefined) {
        const re = new RegExp(G, flags)
        if (!ch.some(f => hunks(splitLines(s.store.text(f.a?.hash)), splitLines(s.store.text(f.b?.hash)), 0).some(k => k.lines.some(l => re.test(l.slice(1)))))) return false
      }
    }
    return true
  })
  if (graph && filtered.length < list.length) {
    // Граф соединяет показанные коммиты через пропущенные.
    const keep = new Set(filtered)
    const up = (h: string): string[] => (parents.get(h) ?? []).flatMap(q => keep.has(q) ? [q] : up(q))
    for (const h of filtered) parents.set(h, [...new Set(up(h))])
  }
  const skip = Number(p.val('skip') ?? 0), max = p.has('max-count') ? Number(p.val('max-count')) : Infinity
  let shown = filtered.slice(skip, skip + max)
  if (p.has('reverse')) shown = shown.reverse()
  const deco = p.has('no-decorate') || p.val('decorate') === 'no' || (s.config(x.repo, 'log.decorate') === 'false' && !p.has('decorate')) ? new Map<string, string[]>() : decorations(x)
  const fmt = p.val('pretty') ?? p.val('format')
  const terminator = p.has('oneline') || fmt === 'oneline' || (!!fmt && (fmt.startsWith('tformat:') || (fmt.includes('%') && !fmt.startsWith('format:'))))
  const separate = !terminator
  const diff = wantsDiff(p) && !p.has('no-patch')
  shown.forEach((h, i) => {
    const text = header(x, h, p, deco.get(h) ?? [])
    let d = ''
    if (diff) {
      d = commitDiff(x, h, p, followed.has(h) ? q => q === followed.get(h) : match, false)
      // Между сообщением и diff — пустая строка; у --stat вместе с -p git ставит «---».
      if (d && !(p.has('oneline') || fmt === 'oneline')) d = `${p.has('patch') && p.has('stat') ? '---\n' : '\n'}${d}`
    }
    if (!graph) {
      x.out(separate && i ? `\n${text}${d}` : text + d)
      return
    }
    if (separate && i) x.out(`${graph.line().trimEnd() ? graph.line() : ''}\n`)
    graph.update(h, parents.get(h) ?? [])
    for (const l of (text + d).replace(/\n$/, '').split('\n')) x.out(`${graph.pad(graph.line())}${l}\n`)
    while (!graph.finished) x.out(`${graph.line()}\n`)
  })
  return 0
}

export function showCommand(x: Ctx, p: Parsed): number {
  const args = [...p.args], targets: string[] = [], paths: string[] = p.paths ?? []
  for (const a of args) {
    if (resolve(x, a)) targets.push(a)
    else if (/^[^:]+:.+/.test(a)) {
      const [rev, path] = [a.slice(0, a.indexOf(':')), a.slice(a.indexOf(':') + 1)]
      if (!resolve(x, rev)) throw fatal(`invalid object name '${rev}'.`)
      throw fatal(x.s.fs.exists(`${x.wt.root}/${path}`) ? `path '${path}' exists on disk, but not in '${rev}'` : `path '${path}' does not exist in '${rev}'`)
    } else if (targets.length && x.s.fs.exists(x.s.fs.resolve(a, x.cwd))) paths.push(a)
    else throw badRev(a)
  }
  if (!targets.length) targets.push('HEAD')
  const deco = decorations(x), match = paths.length ? pathMatcher(x, paths) : undefined
  targets.forEach((t, i) => {
    const h = t.includes('..') ? null : resolve(x, t)
    if (!h) throw t === 'HEAD' ? fatal(`your current branch '${headRef(x.wt)?.slice(11)}' does not have any commits yet`) : badRev(t)
    const show = (hash: string): void => {
      const o = x.s.store.map.get(hash)!
      if (o.type === 'blob') { x.out(o.data); return }
      if (o.type === 'tree') { x.out(`tree ${t}\n\n${o.entries.map(e => `${e.name}${e.mode === '040000' ? '/' : ''}\n`).join('')}`); return }
      if (o.type === 'tag') {
        x.out(`tag ${o.tag}\nTagger: ${o.tagger.name} <${o.tagger.email}>\nDate:   ${formatDate(o.tagger, p.val('date') ?? 'default', x.s.clock)}\n\n${o.message}\n`)
        show(o.object)
        return
      }
      const text = header(x, hash, p, p.has('no-decorate') ? [] : deco.get(hash) ?? [])
      const d = p.has('no-patch') ? '' : commitDiff(x, hash, p, match, true)
      const fmt = p.val('pretty') ?? p.val('format')
      x.out(text + ((d || (o.parents.length > 1 && !p.has('no-patch'))) && !p.has('oneline') && fmt !== 'oneline' ? `\n${d}` : d))
    }
    if (i && x.s.store.map.get(h)?.type === 'commit' && !p.has('oneline')) x.out('\n')
    show(h)
  })
  return 0
}

export function diffCommand(x: Ctx, p: Parsed): number {
  const { s, repo, wt } = x
  const args = [...p.args], revs: string[] = [], paths = [...(p.paths ?? [])]
  let base: [string, string] | null = null, loose = false
  for (const a of args) {
    const range = /^(.*?)(\.{2,3})(.*)$/.exec(a)
    if (!loose && range && !a.includes('../') && a !== '..') {
      const l = commitOf(x, range[1] || 'HEAD', () => badRev(a)), r = commitOf(x, range[3] || 'HEAD', () => badRev(a))
      base = range[2] === '..' ? [l, r] : [s.mergeBases(l, r)[0] ?? l, r]
    } else if (!loose && resolve(x, a)) revs.push(a)
    else if (s.fs.exists(s.fs.resolve(a, x.cwd)) || wt.index.has(s.fs.resolve(a, x.cwd).slice(wt.root.length + 1)) || a.includes('*')) { paths.push(a); loose = true }
    else throw badRev(a)
  }
  const match = paths.length ? pathMatcher(x, paths) : () => true
  const o = diffOptions(p), cached = p.has('cached'), renames = !p.has('no-renames')
  const files = (spec: string): Flat => {
    const h = s.store.peel(resolve(x, spec)!), obj = s.store.map.get(h)
    return obj?.type === 'tree' ? s.store.flat(h) : s.store.files(h)
  }
  // Сравнение двух файлов: git diff a:x b:x
  if (revs.length === 2 && revs.every(r => s.store.map.get(resolve(x, r)!)?.type === 'blob')) {
    const [l, r] = revs as [string, string]
    const name = (q: string) => q.slice(q.indexOf(':') + 1)
    const a = { mode: '100644', hash: resolve(x, l)! }, b = { mode: '100644', hash: resolve(x, r)! }
    if (a.hash !== b.hash) x.out(renderDiff(sourceOf(x), [{ status: 'M', path: name(r), ...(name(l) !== name(r) && { from: name(l) }), a, b }], o))
    return p.has('exit-code') && a.hash !== b.hash ? 1 : 0
  }
  if (revs.length > 2) throw unsupported('diff больше чем двух ревизий')
  let changes: FileChange[], combined = '', unmerged = ''
  const keep = (f: Flat): Flat => new Map([...f].filter(([q]) => match(q)))
  if (base) changes = compareFiles(s.store, keep(s.store.files(base[0])), keep(s.store.files(base[1])), renames)
  else if (revs.length === 2) changes = compareFiles(s.store, keep(files(revs[0]!)), keep(files(revs[1]!)), renames)
  else if (cached) {
    const index: Flat = new Map([...wt.index].filter(([q]) => !wt.intent.has(q)))
    const from = revs[0] ? files(revs[0]) : s.store.files(headHash(repo, wt))
    changes = compareFiles(s.store, keep(new Map([...from].filter(([q]) => !wt.conflicts.has(q)))), keep(index), renames)
    for (const q of wt.conflicts.keys()) if (match(q)) combined += `* Unmerged path ${s.quote(repo, q)}\n`
  } else if (revs.length === 1) {
    const from = files(revs[0]!), work = s.work(wt)
    const now: Flat = new Map([...work].filter(([q]) => wt.index.has(q) || wt.conflicts.has(q) || from.has(q)))
    changes = compareFiles(s.store, keep(from), keep(now), renames)
  } else {
    const st = s.status(repo, wt)
    changes = st.unstaged.filter(c => match(c.path))
    const src = sourceOf(x)
    for (const [q, c] of [...wt.conflicts].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
      if (!match(q)) continue
      const now = s.fs.read(`${wt.root}/${q}`)
      if (o.nameOnly || o.nameStatus || o.stat) { combined += o.nameOnly ? `${s.quote(repo, q)}\n` : o.nameStatus ? `U\t${s.quote(repo, q)}\n` : ` ${q} | Unmerged\n`; continue }
      if (!c[2] || !c[3]) { unmerged += `* Unmerged path ${s.quote(repo, q)}\n`; continue }
      combined += combinedDiff(q, [s.store.text(c[2].hash), s.store.text(c[3].hash)], now ?? null, `index ${src.short(c[2].hash)},${src.short(c[3].hash)}..0000000\n`, true)
        || `diff --cc ${q}\nindex ${src.short(c[2].hash)},${src.short(c[3].hash)}..0000000\n--- a/${q}\n+++ b/${q}\n`
    }
  }
  const text = combined + unmerged + (changes.length ? renderDiff(sourceOf(x), changes, o) : '')
  if (!p.has('quiet')) x.out(text)
  return (p.has('exit-code') || p.has('quiet')) && text ? 1 : 0
}

export function blameCommand(x: Ctx, p: Parsed): number {
  const { s, wt, repo } = x
  const paths = p.paths ?? p.args.slice(-1), revArg = p.paths ? p.args[0] : p.args.length > 1 ? p.args[0] : undefined
  if (paths.length !== 1) throw fatal('usage: git blame [<options>] [<rev>] [--] <file>')
  const path = s.fs.resolve(paths[0]!, x.cwd).slice(wt.root.length + 1)
  const start = revArg ? commitOf(x, revArg) : headHash(repo, wt)
  if (!start || !s.store.files(start).has(path)) throw fatal(`no such path '${path}' in ${revArg ?? 'HEAD'}`)
  const text = revArg ? s.store.text(s.store.files(start).get(path)!.hash) : s.fs.read(`${wt.root}/${path}`)
  if (text === undefined) throw fatal(`Cannot lstat '${path}': No such file or directory`)
  const lines = splitLines(text)
  const owner = lines.map((): { h: string | null; line: number; path: string } => ({ h: null, line: 0, path }))
  const visit = (h: string, name: string, text: string, todo: { out: number; line: number }[]): void => {
    // todo: строки этой версии, у которых ещё нет автора.
    const c = s.store.commit(h)
    let rest = todo
    for (const parent of c.parents) {
      if (!rest.length) break
      const files = s.store.files(parent)
      const from = files.has(name) ? name : compareFiles(s.store, files, s.store.files(h)).find(f => f.path === name)?.from
      if (!from) continue
      const before = s.store.text(files.get(from)!.hash), map = lineMap(before, text)
      visit(parent, from, before, rest.filter(t => map.has(t.line)).map(t => ({ out: t.out, line: map.get(t.line)! })))
      rest = rest.filter(t => !map.has(t.line))
    }
    for (const t of rest) owner[t.out] = { h, line: t.line, path: name }
  }
  const lineMap = (a: string, b: string): Map<number, number> => {
    const m = new Map<number, number>(), x = splitLines(a), y = splitLines(b)
    let i = 0, j = 0
    for (const c of [...diffLines(x, y), { a: x.length, aLen: 0, b: y.length, bLen: 0 }]) {
      while (j < c.b) m.set(j++, i++)
      i = c.a + c.aLen
      j = c.b + c.bLen
    }
    return m
  }
  const committed = s.store.text(s.store.files(start).get(path)!.hash), map = lineMap(committed, text)
  visit(start, path, committed, lines.flatMap((_, out) => map.has(out) ? [{ out, line: map.get(out)! }] : []))
  let from = 1, to = lines.length
  const L = p.val('L')
  if (L) {
    const m = /^(\d+)(?:,(\+?)(\d+))?$/.exec(L)
    if (!m) throw unsupported(`-L ${L}: укажите номера строк, например -L 2,5`)
    from = Number(m[1])
    to = m[3] ? m[2] ? from + Number(m[3]) - 1 : Number(m[3]) : lines.length
    if (from > lines.length) throw fatal(`file ${path} has only ${lines.length} line${lines.length === 1 ? '' : 's'}`)
  }
  const none: Person = { name: 'Not Committed Yet', email: 'not.committed.yet', time: s.clock, zone: '+0300' }
  const rows = owner.slice(from - 1, to).map((o, i) => ({ ...o, n: from + i, who: o.h ? s.store.commit(o.h).author : none }))
  const width = Math.max(...rows.map(r => [...r.who.name].length)), digits = String(Math.min(to, lines.length)).length
  const showPath = new Set(rows.filter(r => r.h).map(r => r.path)).size > 1 || rows.some(r => r.path !== path)
  const pathWidth = Math.max(...rows.map(r => r.path.length))
  for (const r of rows) {
    const root = r.h && !s.store.commit(r.h).parents.length
    const id = r.h ? root ? `^${r.h.slice(0, 7)}` : r.h.slice(0, 8) : '00000000'
    const info = p.has('s') ? '' : `(${r.who.name.padEnd(width + r.who.name.length - [...r.who.name].length)} ${formatDate(r.who, 'iso', s.clock)} `
    const line = lines[r.n - 1]!
    x.out(`${id}${showPath ? ` ${r.path.padEnd(pathWidth)}` : ''} ${info}${String(r.n).padStart(digits)}) ${line}${line.endsWith('\n') ? '' : '\n'}`)
  }
  return 0
}

export const fastForwardStat = (x: Pick<Ctx, 's' | 'repo'>, a: Flat, b: Flat): string => {
  const c = compareFiles(x.s.store, a, b), src = sourceOf(x)
  return c.length ? statText(src, c, false) + summaryText(src, c) : ''
}
export type { State }
