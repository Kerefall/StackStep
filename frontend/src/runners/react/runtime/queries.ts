// Поиск по DOM в духе Testing Library: роли, подписи, текст.
export type Match = string | RegExp
export interface TextOptions { exact?: boolean }
export interface RoleOptions extends TextOptions {
  name?: Match; level?: number; checked?: boolean; selected?: boolean; expanded?: boolean; pressed?: boolean; disabled?: boolean; hidden?: boolean
}

const squash = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()

function matches(text: string | null, want: Match, exact = true): boolean {
  if (text === null) return false
  const t = squash(text)
  if (want instanceof RegExp) return new RegExp(want.source, want.flags.replace(/[gy]/g, '')).test(t)
  return exact ? t === squash(String(want)) : t.toLowerCase().includes(squash(String(want)).toLowerCase())
}

const INPUT_ROLES: Record<string, string> = {
  button: 'button', submit: 'button', reset: 'button', image: 'button', checkbox: 'checkbox', radio: 'radio', range: 'slider',
  number: 'spinbutton', search: 'searchbox', text: 'textbox', email: 'textbox', tel: 'textbox', url: 'textbox',
}
const TAG_ROLES: Record<string, string> = {
  button: 'button', textarea: 'textbox', ul: 'list', ol: 'list', menu: 'list', li: 'listitem', nav: 'navigation', main: 'main', aside: 'complementary',
  article: 'article', dialog: 'dialog', table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tfoot: 'rowgroup', tr: 'row', td: 'cell',
  option: 'option', progress: 'progressbar', meter: 'meter', fieldset: 'group', details: 'group', optgroup: 'group', hr: 'separator',
  output: 'status', figure: 'figure', form: 'form', p: 'paragraph', strong: 'strong', em: 'emphasis', code: 'code', time: 'time',
  h1: 'heading', h2: 'heading', h3: 'heading', h4: 'heading', h5: 'heading', h6: 'heading',
}

export function roleOf(el: Element): string | null {
  const explicit = el.getAttribute('role')?.trim().split(/\s+/)[0]
  if (explicit) return explicit
  const tag = el.localName
  switch (tag) {
    case 'a': case 'area': return el.hasAttribute('href') ? 'link' : 'generic'
    case 'img': return el.getAttribute('alt') === '' ? 'presentation' : 'img'
    case 'input': {
      const type = (el.getAttribute('type') ?? 'text').toLowerCase()
      const role = type in INPUT_ROLES ? INPUT_ROLES[type]! : ['password', 'hidden', 'date', 'time', 'color', 'file'].includes(type) ? null : 'textbox'
      return el.hasAttribute('list') && role === 'textbox' ? 'combobox' : role
    }
    case 'select': return el.hasAttribute('multiple') || Number(el.getAttribute('size')) > 1 ? 'listbox' : 'combobox'
    case 'th': return el.getAttribute('scope') === 'row' ? 'rowheader' : 'columnheader'
    case 'header': case 'footer':
      return el.closest('article, aside, main, nav, section') ? 'generic' : tag === 'header' ? 'banner' : 'contentinfo'
    case 'section': return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : 'generic'
    default: return TAG_ROLES[tag] ?? null
  }
}

function isHidden(el: Element): boolean {
  for (let e: Element | null = el; e; e = e.parentElement) {
    if (e.hasAttribute('hidden') || e.getAttribute('aria-hidden') === 'true') return true
    const style = (e as HTMLElement).style
    if (style?.display === 'none' || style?.visibility === 'hidden') return true
    if (e.localName === 'dialog' && !e.hasAttribute('open')) return true
    const parent = e.parentElement
    if (parent?.localName === 'details' && !parent.hasAttribute('open') && e.localName !== 'summary') return true
  }
  return false
}

const LABELLED = 'input, select, textarea, button, output, meter, progress'

function labelsOf(el: Element): Element[] {
  if (!el.matches(LABELLED)) return []
  const byFor = el.id ? [...el.ownerDocument.querySelectorAll('label')].filter(l => l.getAttribute('for') === el.id) : []
  const wrap = el.closest('label')
  return wrap && !wrap.hasAttribute('for') && !byFor.includes(wrap) ? [...byFor, wrap] : byFor
}

const FROM_CONTENT = new Set(('button link heading option cell columnheader rowheader row tab menuitem menuitemcheckbox menuitemradio ' +
  'checkbox radio switch tooltip treeitem').split(' '))

function contentName(node: Node, skip?: Element): string {
  if (node.nodeType === 3) return node.textContent ?? ''
  if (node.nodeType !== 1 || node === skip) return ''
  const el = node as Element
  if (el.localName === 'script' || el.localName === 'style' || el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') return ''
  const label = el.getAttribute('aria-label')
  if (label) return label
  if (el.localName === 'img') return el.getAttribute('alt') ?? ''
  return [...el.childNodes].map(n => contentName(n, skip)).join(/^(a|abbr|b|code|em|i|mark|small|span|strong|sub|sup|button|label|time)$/.test(el.localName) ? '' : ' ')
}

export function nameOf(el: Element): string {
  const ids = el.getAttribute('aria-labelledby')
  if (ids) {
    const text = ids.split(/\s+/).map(id => { const e = el.ownerDocument.getElementById(id); return e ? contentName(e) : '' }).join(' ')
    if (text.trim()) return squash(text)
  }
  const aria = el.getAttribute('aria-label')
  if (aria?.trim()) return squash(aria)
  const labels = labelsOf(el)
  if (labels.length) return squash(labels.map(l => contentName(l, el)).join(' '))
  const tag = el.localName
  if (tag === 'img') return squash(el.getAttribute('alt') ?? el.getAttribute('title'))
  if (tag === 'input') {
    const type = el.getAttribute('type')
    if (type === 'submit' || type === 'button' || type === 'reset') return squash(el.getAttribute('value') ?? { submit: 'Submit', reset: 'Reset', button: '' }[type])
  }
  const caption = { fieldset: 'legend', table: 'caption', figure: 'figcaption' }[tag]
  const own = caption && [...el.children].find(c => c.localName === caption)
  if (own) return squash(contentName(own))
  const role = roleOf(el)
  if (role && FROM_CONTENT.has(role)) {
    const text = squash([...el.childNodes].map(n => contentName(n)).join(tag === 'tr' ? ' ' : ''))
    if (text) return text
  }
  return squash(el.getAttribute('title') ?? el.getAttribute('placeholder'))
}

const bool = (v: string | null) => v === null ? undefined : v === 'true'

function fits(el: Element, role: string, o: RoleOptions): boolean {
  if (roleOf(el) !== role) return false
  if (!o.hidden && isHidden(el)) return false
  if (o.level !== undefined && Number(el.getAttribute('aria-level') ?? /^h([1-6])$/.exec(el.localName)?.[1]) !== o.level) return false
  const e = el as HTMLInputElement & HTMLOptionElement
  if (o.checked !== undefined && (bool(el.getAttribute('aria-checked')) ?? Boolean(e.checked)) !== o.checked) return false
  if (o.selected !== undefined && (bool(el.getAttribute('aria-selected')) ?? Boolean(e.selected)) !== o.selected) return false
  if (o.expanded !== undefined && bool(el.getAttribute('aria-expanded')) !== o.expanded) return false
  if (o.pressed !== undefined && bool(el.getAttribute('aria-pressed')) !== o.pressed) return false
  if (o.disabled !== undefined && (isDisabled(el) || el.getAttribute('aria-disabled') === 'true') !== o.disabled) return false
  return o.name === undefined || matches(nameOf(el), o.name, o.exact)
}

export const isDisabled = (el: Element): boolean =>
  el.matches('button, input, select, textarea, option, fieldset') && (el.hasAttribute('disabled') ||
    Boolean(el.parentElement?.closest('fieldset[disabled]') && !el.closest('legend')))

type Find = (root: Element, want: never, o: never) => Element[]
const all = (root: Element, selector = '*') => [...root.querySelectorAll(selector)]
const ownText = (el: Element) => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent ?? '').join('')
const byAttr = (attr: string) => (root: Element, want: Match, o?: TextOptions) => all(root, `[${attr}]`).filter(e => matches(e.getAttribute(attr), want, o?.exact))

const FINDERS = {
  Text: (root: Element, want: Match, o?: TextOptions) =>
    [root, ...all(root)].filter(e => !/^(script|style)$/.test(e.localName) && squash(ownText(e)) !== '' && matches(ownText(e), want, o?.exact)),
  Role: (root: Element, role: string, o?: RoleOptions) => all(root).filter(e => fits(e, role, o ?? {})),
  LabelText: (root: Element, want: Match, o?: TextOptions) => all(root).filter(e => {
    if (matches(e.getAttribute('aria-label'), want, o?.exact)) return true
    const ids = e.getAttribute('aria-labelledby')?.split(/\s+/).map(id => e.ownerDocument.getElementById(id)?.textContent ?? '').join(' ')
    if (ids !== undefined && matches(ids, want, o?.exact)) return true
    return labelsOf(e).some(l => matches(contentName(l, e), want, o?.exact) || matches(l.textContent, want, o?.exact))
  }),
  PlaceholderText: byAttr('placeholder'), AltText: byAttr('alt'), Title: byAttr('title'), TestId: byAttr('data-testid'),
  DisplayValue: (root: Element, want: Match, o?: TextOptions) => all(root, 'input, select, textarea').filter(e => {
    if (e.localName === 'select') return [...(e as HTMLSelectElement).options].some(x => x.selected && matches(x.textContent, want, o?.exact))
    return !/^(checkbox|radio)$/.test((e as HTMLInputElement).type) && matches((e as HTMLInputElement).value, want, o?.exact)
  }),
} satisfies Record<string, Find>

const NAMES: Record<keyof typeof FINDERS, string> = {
  Text: 'текст', Role: 'роль', LabelText: 'поле с подписью', PlaceholderText: 'placeholder', AltText: 'alt', Title: 'title',
  TestId: 'data-testid', DisplayValue: 'поле со значением',
}

const show = (v: unknown) => v instanceof RegExp ? String(v) : `«${String(v)}»`

export function htmlOf(root: Element, limit = 300): string {
  const html = squash(root.innerHTML.replace(/<!--.*?-->/g, ''))
  return html === '' ? 'пусто' : html.length > limit ? `${html.slice(0, limit)}…` : html
}

function describe(kind: keyof typeof FINDERS, want: unknown, o?: RoleOptions): string {
  const name = o?.name
  const extra = Object.entries(o ?? {}).filter(([k]) => k !== 'name' && k !== 'exact').map(([k, v]) => `${k}=${String(v)}`).join(', ')
  return `${NAMES[kind]} ${show(want)}${name === undefined ? '' : ` с именем ${show(name)}`}${extra ? ` (${extra})` : ''}`
}

type Args = [want: never, options?: never, wait?: { timeout?: number }]
export type Queries = Record<string, (...args: Args) => unknown>

export function queriesFor(root: () => Element, waitFor: (f: () => unknown, o?: { timeout?: number }) => Promise<unknown>): Queries {
  const out: Queries = {}
  for (const kind of Object.keys(FINDERS) as (keyof typeof FINDERS)[]) {
    const find = (want: never, o?: never) => {
      if (want === undefined || want === null) throw new Error(`Поиск By${kind}: не указано, что искать`)
      return (FINDERS[kind] as (r: Element, w: never, o?: never) => Element[])(root(), want, o)
    }
    const missing = (want: unknown, o?: RoleOptions) => {
      const roles = kind === 'Role' ? [...new Set(all(root()).filter(e => roleOf(e) === want && (o?.hidden || !isHidden(e))).map(e => show(nameOf(e))))] : []
      const seen = roles.length ? `Есть с этой ролью: ${roles.slice(0, 8).join(', ')}` : `На странице: ${htmlOf(root())}`
      return new Error(`не найдено: ${describe(kind, want, o)}. ${seen}`)
    }
    const getAll = (want: never, o?: never) => {
      const found = find(want, o)
      if (!found.length) throw missing(want, o)
      return found
    }
    const one = (found: Element[], want: never, o?: never) => {
      if (found.length > 1) throw new Error(`найдено ${found.length} вместо одного: ${describe(kind, want, o)}`)
      return found[0] ?? null
    }
    out[`queryAllBy${kind}`] = find
    out[`queryBy${kind}`] = (want, o) => one(find(want, o), want, o)
    out[`getAllBy${kind}`] = getAll
    out[`getBy${kind}`] = (want, o) => one(getAll(want, o), want, o)
    out[`findAllBy${kind}`] = (want, o, wait) => waitFor(() => getAll(want, o), wait)
    out[`findBy${kind}`] = (want, o, wait) => waitFor(() => one(getAll(want, o), want, o), wait)
  }
  return out
}
