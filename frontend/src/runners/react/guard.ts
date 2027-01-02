// Отдельно от compile.ts: в Node этот путь пакета не импортируется, а защита нужна только просмотру.
import { parse } from 'sucrase/dist/esm/parser/index.js'
import { TokenType as tt } from 'sucrase/dist/esm/parser/tokenizer/types.js'

/**
 * Вставляет __guard() в циклы: бесконечный цикл в просмотре заморозил бы вкладку. Строки не сдвигаются.
 * Принимает результат compile().
 */
export function guardLoops(js: string): string {
  const { tokens } = parse(js, false, false, false)
  const inserts: [number, string][] = []
  const closing = (from: number) => {
    let depth = 0
    for (let i = from; i < tokens.length; i++) {
      const t = tokens[i]!.type
      if (t === tt.parenL) depth++
      else if (t === tt.parenR && --depth === 0) return i
    }
    return -1
  }
  for (const [i, t] of tokens.entries()) {
    const prev = tokens[i - 1]?.type
    if (prev === tt.dot || prev === tt.questionDot) continue
    if (t.type === tt._while && tokens[i + 1]?.type === tt.parenL) {
      const end = closing(i + 1)
      if (end > 0) inserts.push([tokens[i + 1]!.end, '__guard(),('], [tokens[end]!.start, ')'])
    } else if (t.type === tt._for) {
      const open = tokens[i + 1]?.type === tt.parenL ? i + 1 : i + 2
      const end = closing(open)
      if (end < 0) continue
      const semis: number[] = []
      let depth = 0
      for (let k = open; k < end; k++) {
        const type = tokens[k]!.type
        if (type === tt.parenL || type === tt.braceL || type === tt.bracketL || type === tt.dollarBraceL) depth++
        else if (type === tt.parenR || type === tt.braceR || type === tt.bracketR) depth--
        else if (type === tt.semi && depth === 1) semis.push(k)
      }
      if (semis.length === 2) {
        const empty = semis[1] === semis[0]! + 1
        inserts.push([tokens[semis[0]!]!.end, empty ? '__guard(),true' : '__guard(),('])
        if (!empty) inserts.push([tokens[semis[1]!]!.start, ')'])
      } else if (tokens[end + 1]?.type === tt.braceL) inserts.push([tokens[end + 1]!.end, '__guard();'])
    } else if (t.type === tt.arrow && tokens[i + 1]?.type === tt.braceL) {
      inserts.push([tokens[i + 1]!.end, '__guard();'])
    } else if (t.type === tt._function) {
      let k = i + 1
      while (tokens[k] && tokens[k]!.type !== tt.parenL) k++
      const end = closing(k)
      if (end > 0 && tokens[end + 1]?.type === tt.braceL) inserts.push([tokens[end + 1]!.end, '__guard();'])
    }
  }
  let out = '', at = 0
  for (const [pos, text] of inserts.map((x, i) => [...x, i] as const).sort((a, b) => a[0] - b[0] || a[2] - b[2])) {
    out += js.slice(at, pos) + text
    at = pos
  }
  return out + js.slice(at)
}
