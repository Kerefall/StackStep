// Построчное сравнение и трёхстороннее слияние. Алгоритм Майерса с теми же правилами
// сдвига групп строк, что у git: иначе diff и конфликты отличались бы от настоящих.

export const splitLines = (s: string): string[] => s.match(/[^\n]*\n|[^\n]+$/g) ?? []

/** Замена `aLen` строк с `a` на `bLen` строк с `b`. */
export interface Change { a: number; aLen: number; b: number; bLen: number }

interface Side { lines: string[]; changed: boolean[] }

export function diffLines(a: string[], b: string[]): Change[] {
  const A: Side = { lines: a, changed: a.map(() => false) }
  const B: Side = { lines: b, changed: b.map(() => false) }
  let start = 0, endA = a.length, endB = b.length
  while (start < endA && start < endB && a[start] === b[start]) start++
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA--; endB-- }
  const ia = significant(A, b, start, endA), ib = significant(B, a, start, endB)
  compare(ia.map(i => a[i]!), 0, ia.length, ib.map(i => b[i]!), 0, ib.length, i => { A.changed[ia[i]!] = true }, i => { B.changed[ib[i]!] = true })
  compact(A, B)
  compact(B, A)
  const out: Change[] = []
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (!A.changed[i] && !B.changed[j]) { i++; j++; continue }
    const c = { a: i, aLen: 0, b: j, bLen: 0 }
    while (i < a.length && A.changed[i]) { i++; c.aLen++ }
    while (j < b.length && B.changed[j]) { j++; c.bLen++ }
    out.push(c)
  }
  return out
}

/** Строки, которых нет на другой стороне, сразу считаются изменёнными. */
function significant(side: Side, other: string[], start: number, end: number): number[] {
  const counts = new Map<string, number>()
  for (const l of other) counts.set(l, (counts.get(l) ?? 0) + 1)
  let limit = 1
  for (let n = side.lines.length; n > 0; n >>= 2) limit <<= 1
  const kind = side.lines.map((l, i) => {
    if (i < start || i >= end) return 1
    const n = counts.get(l) ?? 0
    return n === 0 ? 0 : n >= Math.min(limit, 1024) ? 2 : 1
  })
  const drop = (i: number): boolean => {
    let none = 0, many = 2
    for (const dir of [-1, 1]) {
      let found = 0
      for (let j = i + dir; j >= start && j < end && Math.abs(j - i) <= 100; j += dir) {
        if (kind[j] === 0) found++
        else if (kind[j] === 2) many++
        else break
      }
      if (!found) return false
      none += found
    }
    return many * 4 < many + none
  }
  const keep: number[] = []
  for (let i = start; i < end; i++) {
    if (kind[i] === 1 || (kind[i] === 2 && !drop(i))) keep.push(i)
    else side.changed[i] = true
  }
  return keep
}

function compare(a: string[], a0: number, a1: number, b: string[], b0: number, b1: number, markA: (i: number) => void, markB: (i: number) => void): void {
  while (a0 < a1 && b0 < b1 && a[a0] === b[b0]) { a0++; b0++ }
  while (a0 < a1 && b0 < b1 && a[a1 - 1] === b[b1 - 1]) { a1--; b1-- }
  if (a0 === a1) { for (let i = b0; i < b1; i++) markB(i); return }
  if (b0 === b1) { for (let i = a0; i < a1; i++) markA(i); return }
  const [x, y] = middle(a, a0, a1, b, b0, b1)
  compare(a, a0, x, b, b0, y, markA, markB)
  compare(a, x, a1, b, y, b1, markA, markB)
}

function middle(a: string[], a0: number, a1: number, b: string[], b0: number, b1: number): [number, number] {
  const dMin = a0 - b1, dMax = a1 - b0, base = 1 - dMin
  const fwd = new Int32Array(dMax - dMin + 3), back = new Int32Array(dMax - dMin + 3)
  let fMin = a0 - b0, fMax = fMin, bMin = a1 - b1, bMax = bMin
  const odd = ((fMin - bMin) & 1) !== 0
  fwd[fMin + base] = a0
  back[bMin + base] = a1
  for (;;) {
    if (fMin > dMin) fwd[--fMin - 1 + base] = -1; else ++fMin
    if (fMax < dMax) fwd[++fMax + 1 + base] = -1; else --fMax
    for (let d = fMax; d >= fMin; d -= 2) {
      let i = fwd[d - 1 + base]! >= fwd[d + 1 + base]! ? fwd[d - 1 + base]! + 1 : fwd[d + 1 + base]!
      let j = i - d
      while (i < a1 && j < b1 && a[i] === b[j]) { i++; j++ }
      fwd[d + base] = i
      if (odd && bMin <= d && d <= bMax && back[d + base]! <= i) return [i, j]
    }
    if (bMin > dMin) back[--bMin - 1 + base] = 0x7fffffff; else ++bMin
    if (bMax < dMax) back[++bMax + 1 + base] = 0x7fffffff; else --bMax
    for (let d = bMax; d >= bMin; d -= 2) {
      let i = back[d - 1 + base]! < back[d + 1 + base]! ? back[d - 1 + base]! : back[d + 1 + base]! - 1
      let j = i - d
      while (i > a0 && j > b0 && a[i - 1] === b[j - 1]) { i--; j-- }
      back[d + base] = i
      if (!odd && fMin <= d && d <= fMax && i <= fwd[d + base]!) return [i, j]
    }
  }
}

interface Group { start: number; end: number }

/** Группу изменённых строк часто можно сдвинуть вверх или вниз. Выбираем самое читаемое положение. */
function compact(side: Side, other: Side): void {
  const { lines, changed } = side, n = lines.length
  const next = (s: Side, g: Group): boolean => {
    if (g.end >= s.lines.length) return false
    g.start = g.end + 1
    g.end = g.start
    while (s.changed[g.end]) g.end++
    return true
  }
  const prev = (s: Side, g: Group): void => {
    g.end = g.start - 1
    g.start = g.end
    while (s.changed[g.start - 1]) g.start--
  }
  const up = (g: Group): boolean => {
    if (g.start <= 0 || lines[g.start - 1] !== lines[g.end - 1]) return false
    changed[--g.start] = true
    changed[--g.end] = false
    while (changed[g.start - 1]) g.start--
    return true
  }
  const down = (g: Group): boolean => {
    if (g.end >= n || lines[g.start] !== lines[g.end]) return false
    changed[g.start++] = false
    changed[g.end++] = true
    while (changed[g.end]) g.end++
    return true
  }
  const g: Group = { start: 0, end: 0 }, o: Group = { start: 0, end: 0 }
  while (changed[g.end]) g.end++
  while (other.changed[o.end]) o.end++
  for (;;) {
    if (g.end > g.start) {
      let size: number, earliest: number, matching: number
      do {
        size = g.end - g.start
        matching = -1
        while (up(g)) prev(other, o)
        earliest = g.end
        if (o.end > o.start) matching = g.end
        while (down(g)) {
          next(other, o)
          if (o.end > o.start) matching = g.end
        }
      } while (size !== g.end - g.start)
      if (g.end !== earliest) {
        let target = g.end
        if (matching !== -1) {
          while (o.end === o.start) { up(g); prev(other, o) }
          target = g.end
        } else {
          let best: Score | null = null
          for (let s = Math.max(earliest, g.end - size - 1, g.end - 100); s <= g.end; s++) {
            const score: Score = { indent: 0, penalty: 0 }
            addSplit(lines, s, score)
            addSplit(lines, s - size, score)
            if (!best || 60 * Math.sign(score.indent - best.indent) + score.penalty - best.penalty <= 0) { best = score; target = s }
          }
        }
        while (g.end > target) { up(g); prev(other, o) }
      }
    }
    if (!next(side, g)) break
    next(other, o)
  }
}

interface Score { indent: number; penalty: number }

function indentOf(line: string): number {
  let n = 0
  for (const c of line) {
    if (c === ' ') n++
    else if (c === '\t') n += 8 - n % 8
    else if (!/\s/.test(c)) return n
    if (n >= 200) return 200
  }
  return -1
}

function addSplit(lines: string[], at: number, score: Score): void {
  const eof = at >= lines.length
  const own = eof ? -1 : indentOf(lines[at]!)
  const scan = (from: number, step: number): [number, number] => {
    let blank = 0
    for (let i = from; i >= 0 && i < lines.length; i += step) {
      const d = indentOf(lines[i]!)
      if (d !== -1) return [blank, d]
      if (++blank === 20) return [blank, 0]
    }
    return [blank, -1]
  }
  const [preBlank, pre] = scan(at - 1, -1)
  const [postBlank0, post] = scan(at + 1, 1)
  if (pre === -1 && preBlank === 0) score.penalty += 1
  if (eof) score.penalty += 21
  const postBlank = own === -1 ? 1 + postBlank0 : 0
  const blanks = preBlank + postBlank
  score.penalty += -30 * blanks + 6 * postBlank
  const indent = own !== -1 ? own : post
  score.indent += indent
  if (indent === -1 || pre === -1 || indent === pre) return
  if (indent > pre) score.penalty += blanks ? 10 : -4
  else if (post !== -1 && post > indent) score.penalty += blanks ? 17 : 24
  else score.penalty += blanks ? 17 : 23
}

export interface Hunk { aStart: number; aLen: number; bStart: number; bLen: number; lines: string[]; context: string }

export function hunks(a: string[], b: string[], context = 3): Hunk[] {
  const out: Hunk[] = []
  const changes = diffLines(a, b)
  for (let i = 0; i < changes.length;) {
    let j = i
    while (j + 1 < changes.length && changes[j + 1]!.a - (changes[j]!.a + changes[j]!.aLen) <= context * 2) j++
    const first = changes[i]!, last = changes[j]!
    const a0 = Math.max(0, first.a - context), b0 = first.b - (first.a - a0)
    const a1 = Math.min(a.length, last.a + last.aLen + context)
    const lines: string[] = []
    let at = a0
    for (const c of changes.slice(i, j + 1)) {
      for (; at < c.a; at++) lines.push(` ${a[at]!}`)
      for (; at < c.a + c.aLen; at++) lines.push(`-${a[at]!}`)
      for (let k = c.b; k < c.b + c.bLen; k++) lines.push(`+${b[k]!}`)
    }
    for (; at < a1; at++) lines.push(` ${a[at]!}`)
    const aLen = a1 - a0, bLen = last.b + last.bLen + (a1 - last.a - last.aLen) - b0
    let heading = ''
    for (let k = a0 - 1; k >= 0; k--) if (/^[A-Za-z_$]/.test(a[k]!)) { heading = a[k]!.trimEnd().slice(0, 80); break }
    out.push({ aStart: aLen ? a0 + 1 : a0, aLen, bStart: bLen ? b0 + 1 : b0, bLen, lines, context: heading })
    i = j + 1
  }
  return out
}

export function formatHunks(hs: Hunk[]): string {
  const range = (s: number, l: number) => l === 1 ? String(s) : `${s},${l}`
  return hs.map(h => `@@ -${range(h.aStart, h.aLen)} +${range(h.bStart, h.bLen)} @@${h.context ? ` ${h.context}` : ''}\n${
    h.lines.map(l => l.endsWith('\n') ? l : `${l}\n\\ No newline at end of file\n`).join('')}`).join('')
}

export interface MergeLabels { ours: string; theirs: string }
interface Region { mode: 0 | 1 | 2 | 4; i0: number; n0: number; i1: number; n1: number; i2: number; n2: number }

export function merge3(base: string, ours: string, theirs: string, labels: MergeLabels, favor?: 'ours' | 'theirs'): { text: string; conflicts: number } {
  if (ours === theirs || theirs === base) return { text: ours, conflicts: 0 }
  if (ours === base) return { text: theirs, conflicts: 0 }
  const o = splitLines(base), a = splitLines(ours), b = splitLines(theirs)
  const ca = diffLines(o, a), cb = diffLines(o, b)
  let regions: Region[] = []
  const add = (r: Region): void => {
    const m = regions.at(-1)
    if (m && (r.i1 <= m.i1 + m.n1 || r.i2 <= m.i2 + m.n2)) {
      if (m.mode !== r.mode) m.mode = 0
      m.n0 = r.i0 + r.n0 - m.i0
      m.n1 = r.i1 + r.n1 - m.i1
      m.n2 = r.i2 + r.n2 - m.i2
    } else regions.push(r)
  }
  const onlyA = (x: Change, y?: Change) => { add({ mode: 1, i0: x.a, n0: x.aLen, i1: x.b, n1: x.bLen, i2: y ? y.b - y.a + x.a : x.a + b.length - o.length, n2: x.aLen }) }
  const onlyB = (y: Change, x?: Change) => { add({ mode: 2, i0: y.a, n0: y.aLen, i2: y.b, n2: y.bLen, i1: x ? x.b - x.a + y.a : y.a + a.length - o.length, n1: y.aLen }) }
  let i = 0, j = 0
  while (i < ca.length && j < cb.length) {
    const x = ca[i]!, y = cb[j]!
    if (x.a + x.aLen < y.a) { onlyA(x, y); i++; continue }
    if (y.a + y.aLen < x.a) { onlyB(y, x); j++; continue }
    const same = x.a === y.a && x.aLen === y.aLen && x.bLen === y.bLen && a.slice(x.b, x.b + x.bLen).join('') === b.slice(y.b, y.b + y.bLen).join('')
    if (!same) {
      const off = x.a - y.a, end = off + x.aLen - y.aLen
      const r: Region = { mode: 0, i0: x.a, n0: 0, i1: x.b, n1: 0, i2: y.b, n2: 0 }
      if (off > 0) { r.i0 -= off; r.i1 -= off } else r.i2 += off
      r.n0 = x.a + x.aLen - r.i0
      r.n1 = x.b + x.bLen - r.i1
      r.n2 = y.b + y.bLen - r.i2
      if (end < 0) { r.n0 -= end; r.n1 -= end } else r.n2 += end
      add(r)
    }
    const ex = x.a + x.aLen, ey = y.a + y.aLen
    if (ex >= ey) j++
    if (ey >= ex) i++
  }
  for (; i < ca.length; i++) onlyA(ca[i]!)
  for (; j < cb.length; j++) onlyB(cb[j]!)

  regions = regions.flatMap(r => {
    if (r.mode !== 0 || !r.n1 || !r.n2) return [r]
    const inner = diffLines(a.slice(r.i1, r.i1 + r.n1), b.slice(r.i2, r.i2 + r.n2))
    if (!inner.length) return [{ ...r, mode: 4 as const }]
    return inner.map((c, k): Region => ({ mode: 0, i0: r.i0 + (k ? r.n0 : 0), n0: k ? 0 : r.n0, i1: r.i1 + c.a, n1: c.aLen, i2: r.i2 + c.b, n2: c.bLen }))
  })
  const joined: Region[] = []
  for (const r of regions) {
    const m = joined.at(-1)
    if (m && m.mode === 0 && r.mode === 0 && r.i1 - (m.i1 + m.n1) <= 3) {
      m.n0 = r.i0 + r.n0 - m.i0
      m.n1 = r.i1 + r.n1 - m.i1
      m.n2 = r.i2 + r.n2 - m.i2
    } else joined.push({ ...r })
  }
  let text = '', at = 0, conflicts = 0
  const eol = (s: string) => s && !s.endsWith('\n') ? `${s}\n` : s
  for (const r of joined) {
    if (r.mode === 1 || r.mode === 4) continue
    text += a.slice(at, r.i1).join('')
    const mine = a.slice(r.i1, r.i1 + r.n1).join(''), other = b.slice(r.i2, r.i2 + r.n2).join('')
    if (r.mode === 2) text += other
    else if (favor) text += favor === 'ours' ? mine : other
    else {
      conflicts++
      text = `${eol(text)}<<<<<<< ${labels.ours}\n${eol(mine)}=======\n${eol(other)}>>>>>>> ${labels.theirs}\n`
    }
    at = r.i1 + r.n1
  }
  return { text: text + a.slice(at).join(''), conflicts }
}
