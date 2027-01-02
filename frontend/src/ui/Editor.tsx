import { defaultKeymap, history, historyKeymap, indentMore, indentWithTab, undo } from '@codemirror/commands'
import { go } from '@codemirror/lang-go'
import { javascript } from '@codemirror/lang-javascript'
import { python } from '@codemirror/lang-python'
import { sql, SQLite } from '@codemirror/lang-sql'
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, StreamLanguage, syntaxHighlighting } from '@codemirror/language'
import { csharp } from '@codemirror/legacy-modes/mode/clike'
import { shell } from '@codemirror/legacy-modes/mode/shell'
import { Compartment, EditorState, type Extension, StateEffect, StateField } from '@codemirror/state'
import { Decoration, type DecorationSet, drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, highlightSpecialChars, keymap, lineNumbers } from '@codemirror/view'
import { tags as t } from '@lezer/highlight'
import { useEffect, useRef } from 'react'
import type { Language } from '../api/types'
import { straighten } from '../lib/punct'

const languages: Record<Language, () => Extension> = {
  go: () => [go(), indentUnit.of('\t')],
  js: () => [javascript(), indentUnit.of('  ')],
  react: () => [javascript({ jsx: true }), indentUnit.of('  ')],
  sql: () => [sql({ dialect: SQLite, upperCaseKeywords: true }), indentUnit.of('  ')],
  python: () => [python(), indentUnit.of('    ')],
  csharp: () => [StreamLanguage.define(csharp), indentUnit.of('    ')],
  git: () => [StreamLanguage.define(shell), indentUnit.of('  ')],
}

// На клавиатуре телефона нет Tab, а скобки и знаки спрятаны.
const symbols: Record<Language, string> = {
  go: '( ) { } [ ] := = " \' . , ! & | < > + - * / ;',
  js: '( ) { } [ ] ; = " \' ` $ => . , ! + - * / < > & |',
  react: '( ) { } [ ] < > / = => " \' ` $ ; . , ! & | ?',
  sql: '( ) \' , * = < > ; . _ %',
  python: '( ) [ ] : = " \' # _ { } . , + - * / < >',
  csharp: '( ) { } [ ] ; = " \' . , ! & | < > + - * / =>',
  git: '- -- " . / ~ | >',
}

const colors = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier, t.controlKeyword], color: 'var(--syn-keyword)' },
  { tag: [t.string, t.special(t.string), t.regexp, t.character], color: 'var(--syn-string)' },
  { tag: [t.number, t.bool, t.null, t.atom], color: 'var(--syn-number)' },
  { tag: [t.comment, t.meta], color: 'var(--syn-comment)' },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.function(t.definition(t.variableName)), t.tagName], color: 'var(--syn-function)' },
  { tag: [t.typeName, t.className, t.standard(t.name), t.attributeName], color: 'var(--syn-type)' },
  { tag: t.invalid, color: 'var(--error)' },
])

const theme = EditorView.theme({
  '&': { backgroundColor: 'var(--code-bg)', color: 'var(--text)', fontSize: 'var(--editor-font, 15px)', height: '100%' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.6', fontVariantLigatures: 'none', minHeight: 'var(--editor-min, 16rem)' },
  '.cm-content': { padding: '12px 0', caretColor: 'var(--strong)' },
  '.cm-line': { padding: '0 16px 0 10px' },
  '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--faint)', border: 'none' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 6px 0 14px', minWidth: '36px' },
  '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--code-line)' },
  '.cm-activeLineGutter': { color: 'var(--text)' },
  '.cm-cursor': { borderLeftColor: 'var(--strong)', borderLeftWidth: '2px' },
  '.cm-selectionBackground, &.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground': { backgroundColor: 'var(--selection)' },
  '&.cm-focused .cm-matchingBracket': { backgroundColor: 'var(--selection)', outline: 'none' },
  '.cm-error-line, .cm-error-line.cm-activeLine': { backgroundColor: 'var(--error-bg)', boxShadow: 'inset 3px 0 var(--error)' },
})

const setErrorLine = StateEffect.define<number | undefined>()
const errorLine = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(value, tr) {
    for (const e of tr.effects) {
      if (!e.is(setErrorLine)) continue
      const n = e.value
      return n && n >= 1 && n <= tr.state.doc.lines
        ? Decoration.set(Decoration.line({ class: 'cm-error-line' }).range(tr.state.doc.line(n).from)) : Decoration.none
    }
    return tr.docChanged ? Decoration.none : value
  },
  provide: f => EditorView.decorations.from(f),
})

interface Props {
  language: Language
  value: string
  onChange: (value: string) => void
  onSubmit?: () => void
  label: string
  errorLine?: number
  readOnly?: boolean
}

export default function Editor(props: Props) {
  const host = useRef<HTMLDivElement>(null)
  const view = useRef<EditorView | null>(null)
  const latest = useRef(props)
  const locked = useRef(new Compartment())
  const { language, label, value, readOnly = false } = props
  useEffect(() => { latest.current = props })

  useEffect(() => {
    // В shadow DOM CodeMirror использует adoptedStyleSheets, и его стилям не нужен 'unsafe-inline' в CSP.
    const root = host.current!.shadowRoot ?? host.current!.attachShadow({ mode: 'open', delegatesFocus: true })
    const v = new EditorView({
      parent: root, root,
      state: EditorState.create({
        doc: latest.current.value,
        extensions: [
          keymap.of([{ key: 'Mod-Enter', run: () => { latest.current.onSubmit?.(); return true } }]),
          lineNumbers(), highlightSpecialChars(), history(), drawSelection(), indentOnInput(), bracketMatching(),
          highlightActiveLine(), highlightActiveLineGutter(), EditorState.tabSize.of(4),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          languages[language](), syntaxHighlighting(colors), theme, errorLine,
          EditorView.contentAttributes.of({ 'aria-label': label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' }),
          EditorView.inputHandler.of((target, from, to, text) => {
            const fixed = straighten(target.state.sliceDoc(from, to), text)
            if (fixed === null || target.state.readOnly) return false
            target.dispatch({ changes: { from, to, insert: fixed }, selection: { anchor: from + fixed.length }, userEvent: 'input.type', scrollIntoView: true })
            return true
          }),
          locked.current.of(EditorState.readOnly.of(latest.current.readOnly ?? false)),
          EditorView.updateListener.of(u => { if (u.docChanged) latest.current.onChange(u.state.doc.toString()) }),
        ],
      }),
    })
    view.current = v
    return () => { v.destroy(); view.current = null }
  }, [language, label])

  useEffect(() => {
    const v = view.current
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } })
  }, [value])
  useEffect(() => { view.current?.dispatch({ effects: locked.current.reconfigure(EditorState.readOnly.of(readOnly)) }) }, [readOnly])
  useEffect(() => { view.current?.dispatch({ effects: setErrorLine.of(props.errorLine) }) }, [props.errorLine])

  const edit = (action: (v: EditorView) => void) => {
    const v = view.current
    if (!v || v.state.readOnly) return
    action(v)
    v.focus()
  }
  const type = (text: string) => edit(v => { v.dispatch(v.state.replaceSelection(text), { userEvent: 'input.type', scrollIntoView: true }) })
  const indent = () => edit(v => {
    if (v.state.selection.main.empty) v.dispatch(v.state.replaceSelection(v.state.facet(indentUnit)), { userEvent: 'input.type', scrollIntoView: true })
    else indentMore(v)
  })

  return (
    <>
      <div ref={host} className="editor" />
      {/* Отмена pointerdown и mousedown оставляет фокус в редакторе и не закрывает клавиатуру. */}
      <div className="symbols" role="toolbar" aria-label="Символы для кода" onPointerDown={e => { e.preventDefault() }} onMouseDown={e => { e.preventDefault() }}>
        <button type="button" aria-label="Вставить отступ" disabled={readOnly} onClick={indent}>Tab</button>
        {symbols[language].split(' ').map(c => <button key={c} type="button" aria-label={`Вставить ${c}`} disabled={readOnly} onClick={() => { type(c) }}>{c}</button>)}
        <button type="button" aria-label="Отменить" disabled={readOnly} onClick={() => { edit(undo) }}>↶</button>
      </div>
    </>
  )
}
