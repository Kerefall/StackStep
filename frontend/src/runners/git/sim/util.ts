const encoder = new TextEncoder()
export const utf8 = (s: string): Uint8Array => encoder.encode(s)
export const byteLength = (s: string): number => utf8(s).length

/** SHA-1: нужен, чтобы хеши совпадали с настоящим git. Не для безопасности. */
export function sha1(data: Uint8Array): string {
  const len = data.length
  const total = ((len + 8) >> 6) + 1 << 6
  const buf = new Uint8Array(total)
  buf.set(data)
  buf[len] = 0x80
  const view = new DataView(buf.buffer)
  view.setUint32(total - 8, Math.floor(len / 0x20000000))
  view.setUint32(total - 4, (len << 3) >>> 0)
  const w = new Int32Array(80)
  let a = 0x67452301, b = 0xefcdab89 | 0, c = 0x98badcfe | 0, d = 0x10325476, e = 0xc3d2e1f0 | 0
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getInt32(off + i * 4)
    for (let i = 16; i < 80; i++) {
      const x = w[i - 3]! ^ w[i - 8]! ^ w[i - 14]! ^ w[i - 16]!
      w[i] = (x << 1) | (x >>> 31)
    }
    const a0 = a, b0 = b, c0 = c, d0 = d, e0 = e
    for (let i = 0; i < 80; i++) {
      const [f, k] = i < 20 ? [(b & c) | (~b & d), 0x5a827999] : i < 40 ? [b ^ c ^ d, 0x6ed9eba1]
        : i < 60 ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc] : [b ^ c ^ d, 0xca62c1d6]
      const t = (((a << 5) | (a >>> 27)) + f + e + k + w[i]!) | 0
      e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = t
    }
    a = (a + a0) | 0; b = (b + b0) | 0; c = (c + c0) | 0; d = (d + d0) | 0; e = (e + e0) | 0
  }
  return [a, b, c, d, e].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('')
}

export function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let at = 0
  for (const p of parts) { out.set(p, at); at += p.length }
  return out
}

/** Абсолютный путь без `.`, `..` и лишних `/`. */
export function normalizePath(path: string, cwd = '/'): string {
  const out: string[] = []
  for (const part of (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')) {
    if (!part || part === '.') continue
    if (part === '..') out.pop()
    else out.push(part)
  }
  return `/${out.join('/')}`
}
export const dirname = (p: string): string => p.slice(0, Math.max(0, p.lastIndexOf('/'))) || (p.startsWith('/') ? '/' : '')
export const basename = (p: string): string => p.slice(p.lastIndexOf('/') + 1)
export const inside = (path: string, dir: string): boolean => path === dir || path.startsWith(dir === '/' ? '/' : `${dir}/`)
export function relative(from: string, to: string): string {
  const a = from.split('/').filter(Boolean), b = to.split('/').filter(Boolean)
  let i = 0
  while (i < a.length && i < b.length && a[i] === b[i]) i++
  return [...a.slice(i).map(() => '..'), ...b.slice(i)].join('/') || '.'
}
export const cmp = (a: string, b: string): number => a < b ? -1 : a > b ? 1 : 0

/** Имя файла в выводе git: не-ASCII записывается восьмеричными кодами, пока не задан core.quotepath=false. */
export function quotePath(path: string, ascii = true): string {
  // eslint-disable-next-line no-control-regex
  const special = ascii ? /[\x00-\x1f"\\\x7f-\uffff]/ : /[\x00-\x1f"\\\x7f]/
  if (!special.test(path)) return path
  let out = ''
  for (const ch of path) {
    const named = { '\n': '\\n', '\t': '\\t', '"': '\\"', '\\': '\\\\' }[ch]
    if (named) out += named
    else if (ch < ' ' || ch === '\x7f' || (ascii && ch > '\x7f')) for (const b of utf8(ch)) out += `\\${b.toString(8).padStart(3, '0')}`
    else out += ch
  }
  return `"${out}"`
}

/** Шаблон git/gitignore → RegExp для пути относительно `.gitignore`. */
export function globToRegExp(glob: string, pathMode = true): RegExp {
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i]!
    if (c === '*') {
      if (pathMode && glob[i + 1] === '*') {
        const start = i === 0 || glob[i - 1] === '/'
        if (start && glob[i + 2] === '/') { re += '(?:.*/)?'; i += 2; continue }
        if (start && i + 2 >= glob.length) { re += '.+'; i += 1; continue }
        while (glob[i + 1] === '*') i++
      }
      re += pathMode ? '[^/]*' : '.*'
    } else if (c === '?') re += pathMode ? '[^/]' : '.'
    else if (c === '[') {
      const end = glob.indexOf(']', i + 2)
      if (end < 0) re += '\\['
      else { re += `[${glob.slice(i + 1, end).replace(/^!/, '^').replace(/\\/g, '\\\\')}]`; i = end }
    } else if (c === '\\' && i + 1 < glob.length) re += escapeRegExp(glob[++i]!)
    else re += escapeRegExp(c)
  }
  return new RegExp(`^${re}$`, 's')
}
export const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')

/** Регулярные выражения grep/sed (BRE и ERE) → JS. */
/** Шаблон ученика не разбирается: текст ошибки как у настоящих grep и sed. */
export class RegexError extends Error {
  constructor(message: string) {
    super(/Unterminated group/.test(message) ? 'Unmatched ( or \\(' : /character class/.test(message) ? 'Unmatched [, [^, [:, [., or [=' : 'Invalid regular expression')
  }
}

export function posixRegExp(src: string, extended: boolean, flags = ''): RegExp {
  let s = src
  if (!extended) s = s.replace(/\\([(){}|+?])|([(){}|+?])/g, (_, esc: string | undefined, raw: string) => esc ?? `\\${raw}`)
  s = s.replace(/\[\[:(\w+):\]\]/g, (_, c: string) => `[${{ digit: '0-9', alpha: 'A-Za-zА-Яа-яЁё', alnum: '0-9A-Za-zА-Яа-яЁё', space: '\\s', upper: 'A-ZА-ЯЁ', lower: 'a-zа-яё' }[c] ?? ''}]`)
  try { return new RegExp(s, flags) } catch (e) { throw new RegexError((e as Error).message) }
}
