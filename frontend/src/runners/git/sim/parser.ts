// Разбор небольшого подмножества shell.
export type Part = { t: 'lit'; v: string; q: boolean } | { t: 'var'; name: string; q: boolean } | { t: 'sub'; body: Node; q: boolean }
export type Word = Part[]
export interface Redirect { fd: 0 | 1 | 2; op: '<' | '>' | '>>' | 'dup' | 'here'; target?: Word; to?: 1 | 2; body?: Word }
export type Node =
  | { t: 'simple'; assigns: [string, Word][]; words: Word[]; redirects: Redirect[] }
  | { t: 'pipe'; items: Node[]; not: boolean }
  | { t: 'and' | 'or'; a: Node; b: Node }
  | { t: 'list'; items: Node[] }
  | { t: 'if'; cases: [Node, Node][]; other: Node | null }
  | { t: 'for'; name: string; words: Word[]; body: Node }
  | { t: 'group'; body: Node; redirects: Redirect[] }

export class SyntaxProblem extends Error {
  /** Ввод не закончен: нет закрывающей кавычки, EOF или fi. */
  incomplete: boolean
  constructor(m: string, incomplete = false) { super(m); this.incomplete = incomplete }
}

const RESERVED = ['then', 'else', 'elif', 'fi', 'do', 'done', '}']

class Parser {
  private i = 0
  private pending: { r: Redirect; end: string; raw: boolean; tabs: boolean }[] = []
  private src: string
  constructor(src: string) { this.src = src }

  /** Команды верхнего уровня вместе с исходным текстом. */
  script(): { text: string; node: Node }[] {
    const out: { text: string; node: Node }[] = []
    for (;;) {
      this.blank(true)
      if (this.i >= this.src.length) { this.heredocs(); return out }
      const start = this.i, node = this.andOr()
      let end = this.i
      this.space()
      if (this.src[this.i] === '#') { while (this.i < this.src.length && this.src[this.i] !== '\n') this.i++ }
      const c = this.src[this.i]
      if (c === '\n') { const had = this.pending.length; this.newline(); if (had) end = this.i } else if (c === ';') this.i++
      else if (c === undefined) { if (this.pending.length) throw new SyntaxProblem('не закончен heredoc', true) } else throw new SyntaxProblem(c === '&' ? 'фоновый запуск (&) не поддерживается' : `неожиданный символ «${c}»`)
      out.push({ text: this.src.slice(start, end).trim(), node })
    }
  }
  private heredocs(): void { if (this.pending.length) throw new SyntaxProblem('не закончен heredoc', true) }

  private space(): void {
    for (;;) {
      const c = this.src[this.i]
      if (c === ' ' || c === '\t' || c === '\r') this.i++
      else if (c === '\\' && this.src[this.i + 1] === '\n') this.i += 2
      else return
    }
  }
  private blank(semi = false): void {
    for (;;) {
      this.space()
      const c = this.src[this.i]
      if (c === '#') while (this.i < this.src.length && this.src[this.i] !== '\n') this.i++
      else if (c === '\n') this.newline()
      else if (semi && c === ';') this.i++
      else return
    }
  }
  private newline(): void {
    this.i++
    for (const h of this.pending.splice(0)) {
      let body = ''
      for (;;) {
        if (this.i >= this.src.length) throw new SyntaxProblem(`heredoc не закрыт: нет строки ${h.end}`, true)
        let e = this.src.indexOf('\n', this.i)
        if (e < 0) e = this.src.length
        let line = this.src.slice(this.i, e)
        this.i = Math.min(e + 1, this.src.length)
        if (h.tabs) line = line.replace(/^\t+/, '')
        if (line.replace(/\r$/, '') === h.end) break
        if (e >= this.src.length) throw new SyntaxProblem(`heredoc не закрыт: нет строки ${h.end}`, true)
        body += `${line}\n`
      }
      h.r.body = h.raw ? [{ t: 'lit', v: body, q: true }] : new Parser(body).interpolate()
    }
  }
  /** Текст heredoc без кавычек вокруг маркера: работают $VAR и $(…). */
  interpolate(): Word {
    const out: Word = []
    while (this.i < this.src.length) this.dollarOr(out, true, ch => ch === '\\' && /[$`\\]/.test(this.src[this.i + 1] ?? ''))
    return out
  }
  private lit(w: Word, v: string, q: boolean): void {
    const l = w.at(-1)
    if (l?.t === 'lit' && l.q === q) l.v += v
    else w.push({ t: 'lit', v, q })
  }
  private dollarOr(w: Word, q: boolean, escape: (c: string) => boolean): void {
    const c = this.src[this.i]!
    if (escape(c)) { this.lit(w, this.src[this.i + 1]!, true); this.i += 2; return }
    if (c === '`') throw new SyntaxProblem('вместо `…` используйте $(…)')
    if (c !== '$') { this.lit(w, c, q); this.i++; return }
    const rest = this.src.slice(this.i + 1)
    if (rest.startsWith('((')) throw new SyntaxProblem('арифметика $((…)) не поддерживается')
    if (rest.startsWith('(')) {
      this.i += 2
      const body = this.list([')'])
      if (this.src[this.i] !== ')') throw new SyntaxProblem('нет закрывающей скобки )', true)
      this.i++
      w.push({ t: 'sub', body, q })
      return
    }
    const m = /^(?:\{([A-Za-z_]\w*|[0-9#?@*])\}|([A-Za-z_]\w*|[0-9#?@*]))/.exec(rest)
    if (!m) { if (rest.startsWith('{')) throw new SyntaxProblem('подстановки вида ${x…} не поддерживаются'); this.lit(w, '$', q); this.i++; return }
    w.push({ t: 'var', name: (m[1] ?? m[2])!, q })
    this.i += 1 + m[0].length
  }

  private word(): Word | null {
    const w: Word = []
    const start = this.i
    while (this.i < this.src.length) {
      const c = this.src[this.i]!
      if (/[\s;&|<>()]/.test(c)) break
      if (c === "'") {
        const e = this.src.indexOf("'", this.i + 1)
        if (e < 0) throw new SyntaxProblem("нет закрывающей кавычки '", true)
        this.lit(w, this.src.slice(this.i + 1, e), true)
        this.i = e + 1
      } else if (c === '"') {
        this.i++
        this.lit(w, '', true)
        while (this.src[this.i] !== '"') {
          if (this.i >= this.src.length) throw new SyntaxProblem('нет закрывающей кавычки "', true)
          if (this.src.startsWith('\\\n', this.i)) { this.i += 2; continue }
          this.dollarOr(w, true, ch => ch === '\\' && /["\\$`]/.test(this.src[this.i + 1] ?? ''))
        }
        this.i++
      } else if (c === '\\') {
        if (this.src[this.i + 1] === '\n') { this.i += 2; continue }
        this.lit(w, this.src[this.i + 1] ?? '\\', true)
        this.i += 2
      } else this.dollarOr(w, false, () => false)
    }
    return this.i > start ? w : null
  }
  private peekWord(): string {
    return /^[^\s;&|<>()"'$\\]+/.exec(this.src.slice(this.i))?.[0] ?? ''
  }
  private redirect(list: Redirect[]): boolean {
    const m = /^(?:(&>)|([012])?(<<-?|>>|>&|[<>])(?!\())/.exec(this.src.slice(this.i))
    if (!m) return false
    this.i += m[0].length
    const op = m[3]!
    if (op === '>&') {
      const to = /^[12]/.exec(this.src.slice(this.i))?.[0]
      if (!to) throw new SyntaxProblem('после >& ожидается 1 или 2')
      this.i++
      list.push({ fd: Number(m[2] ?? 1) as 1 | 2, op: 'dup', to: Number(to) as 1 | 2 })
      return true
    }
    this.space()
    const start = this.i, target = this.word()
    if (!target) throw new SyntaxProblem(`после ${m[0]} нужно имя файла`)
    if (m[1]) { list.push({ fd: 1, op: '>', target }, { fd: 2, op: 'dup', to: 1 }); return true }
    if (op.startsWith('<<')) {
      const r: Redirect = { fd: 0, op: 'here' }
      const text = this.src.slice(start, this.i)
      this.pending.push({ r, end: target.map(x => x.t === 'lit' ? x.v : '').join(''), raw: /['"\\]/.test(text), tabs: op === '<<-' })
      list.push(r)
      return true
    }
    list.push({ fd: Number(m[2] ?? (op === '<' ? 0 : 1)) as 0 | 1 | 2, op: op as '<' | '>' | '>>', target })
    return true
  }

  private command(): Node {
    this.space()
    const key = this.peekWord()
    if (key === 'if') return this.ifNode()
    if (key === 'for') {
      this.i += 3
      this.space()
      const name = this.peekWord()
      if (!/^[A-Za-z_]\w*$/.test(name)) throw new SyntaxProblem('после for нужно имя переменной')
      this.i += name.length
      this.space()
      if (this.peekWord() !== 'in') throw new SyntaxProblem('ожидалось for имя in …')
      this.i += 2
      const words: Word[] = []
      for (this.space(); ; this.space()) { const w = this.word(); if (!w) break; words.push(w) }
      this.blank(true)
      this.expect('do')
      const body = this.list(['done'])
      this.expect('done')
      return { t: 'for', name, words, body }
    }
    if (['while', 'until', 'case', 'function', 'select'].includes(key)) throw new SyntaxProblem(`конструкция ${key} не поддерживается`)
    if (key === '{' || this.src[this.i] === '(') {
      const paren = this.src[this.i] === '('
      this.i++
      const body = this.list([paren ? ')' : '}'])
      if (this.src[this.i] !== (paren ? ')' : '}')) throw new SyntaxProblem(`нет закрывающей скобки ${paren ? ')' : '}'}`, true)
      this.i++
      const redirects: Redirect[] = []
      for (this.space(); this.redirect(redirects); this.space());
      return { t: 'group', body, redirects }
    }
    const node: Extract<Node, { t: 'simple' }> = { t: 'simple', assigns: [], words: [], redirects: [] }
    for (;;) {
      this.space()
      if (this.src[this.i] === '#') break
      if (this.redirect(node.redirects)) continue
      const assign = node.words.length ? null : /^([A-Za-z_]\w*)=/.exec(this.src.slice(this.i))
      if (assign) { this.i += assign[0].length; node.assigns.push([assign[1]!, this.word() ?? []]); continue }
      const w = this.word()
      if (!w) break
      node.words.push(w)
    }
    if (!node.words.length && !node.assigns.length && !node.redirects.length) {
      const c = this.src[this.i]
      throw c === undefined || c === '\n' ? new SyntaxProblem('команда не закончена', true) : new SyntaxProblem(`неожиданный символ «${c}»`)
    }
    return node
  }
  private expect(word: string): void {
    this.blank(true)
    if (this.peekWord() !== word) throw new SyntaxProblem(`ожидалось ${word}`, this.i >= this.src.length)
    this.i += word.length
  }
  private ifNode(): Node {
    const cases: [Node, Node][] = []
    let other: Node | null = null
    this.i += 2
    for (;;) {
      const cond = this.list(['then'])
      this.expect('then')
      cases.push([cond, this.list(['elif', 'else', 'fi'])])
      const k = this.peekWord()
      if (k === 'elif') { this.i += 4; continue }
      if (k === 'else') { this.i += 4; other = this.list(['fi']) }
      this.expect('fi')
      return { t: 'if', cases, other }
    }
  }
  private pipeline(): Node {
    this.space()
    let not = false
    while (this.src[this.i] === '!' && /\s/.test(this.src[this.i + 1] ?? '')) { not = !not; this.i++; this.space() }
    const items = [this.command()]
    for (;;) {
      this.space()
      if (this.src[this.i] !== '|' || this.src[this.i + 1] === '|') break
      this.i++
      this.blank()
      items.push(this.command())
    }
    return items.length === 1 && !not ? items[0]! : { t: 'pipe', items, not }
  }
  private andOr(): Node {
    let a = this.pipeline()
    for (;;) {
      this.space()
      const op = this.src.slice(this.i, this.i + 2)
      if (op !== '&&' && op !== '||') return a
      this.i += 2
      this.blank()
      a = { t: op === '&&' ? 'and' : 'or', a, b: this.pipeline() }
    }
  }
  private list(stop: string[]): Node {
    const items: Node[] = []
    for (;;) {
      this.blank(true)
      const c = this.src[this.i]
      if (c === undefined) throw new SyntaxProblem(`ожидалось ${stop.join(' или ')}`, true)
      if (stop.includes(c)) return { t: 'list', items }
      const k = this.peekWord()
      if (stop.includes(k)) return { t: 'list', items }
      if (RESERVED.includes(k)) throw new SyntaxProblem(`неожиданное слово ${k}`)
      items.push(this.andOr())
      this.space()
      const e = this.src[this.i]
      if (e !== undefined && e !== ';' && e !== '\n' && e !== '#' && !stop.includes(e)) throw new SyntaxProblem(`неожиданный символ «${e}»`)
    }
  }
}
export const parseScript = (src: string): { text: string; node: Node }[] => new Parser(src.replace(/\r\n/g, '\n')).script()
