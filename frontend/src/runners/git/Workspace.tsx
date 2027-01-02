import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { straightenValue } from '../../lib/punct'
import { Cancelled, RunnerUnavailable, type WorkspaceProps } from '../types'
import { editorCommand, type Completion, type Entry, type View } from './engine'
import { Host, Timeout } from './host'
import type { EditorRequest } from './sim'
import './workspace.css'

const COMMAND_TIMEOUT = 5000
const SHOWN = 200
const SYMBOLS = ['-', '--', '"', '.', '/', '~', '|', '>']

const join = (log: string, block: string) => log.trim() ? `${log.replace(/\n+$/, '')}\n${block}` : block
const comments = (starter: string) => starter.split('\n').filter(l => l.startsWith('#')).map(l => l.replace(/^#\s?/, ''))

interface Session { code: string; host: Host }

function Prompt({ prompt }: { prompt: View['prompt'] }) {
  return <span className="git-prompt"><span className="git-dir">{prompt.dir}</span>{prompt.branch && <span className="git-branch"> ({prompt.branch})</span>}$</span>
}

interface Line extends Entry { prompt?: View['prompt'] }

export default function Workspace({ task, code, onChange, disabled }: WorkspaceProps) {
  const setup = task.check.kind === 'git' ? task.check.setup : ''
  const [view, setView] = useState<View | null>(null)
  const [lines, setLines] = useState<Line[]>([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [options, setOptions] = useState('')
  const [editor, setEditor] = useState<(EditorRequest & { value: string }) | null>(null)
  const session = useRef<Session | null>(null)
  const history = useRef<string[]>([])
  const cursor = useRef<number | null>(null)
  const draft = useRef('')
  const screen = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const refocus = useRef(false)
  const id = useId()

  const failure = (e: unknown) => e instanceof RunnerUnavailable ? e.message
    : e instanceof Timeout ? 'Команды выполнялись слишком долго. Нажмите «Начать заново».' : 'Терминал не запустился. Обновите страницу.'

  // Код меняется снаружи (сброс): сеанс строится заново по журналу.
  useEffect(() => {
    if (session.current?.code === code) return
    session.current?.host.dispose()
    const own = session.current = { code, host: new Host() }
    setBusy(true)
    setError('')
    setOptions('')
    setEditor(null)
    own.host.call<View>({ type: 'open', setup, log: code }).then(v => {
      if (session.current !== own) return
      history.current = v.entries.map(e => e.input)
      cursor.current = null
      setView(v)
      setLines(v.entries)
      setBusy(false)
    }, (e: unknown) => {
      if (session.current !== own || e instanceof Cancelled) return
      setError(failure(e))
      setBusy(false)
    })
  }, [code, setup])
  useEffect(() => () => { session.current?.host.dispose(); session.current = null }, [])

  useLayoutEffect(() => {
    const el = screen.current
    if (el) el.scrollTop = el.scrollHeight
  }, [lines, options, view])
  useEffect(() => {
    if (!editor && refocus.current) { refocus.current = false; field.current?.focus() }
  }, [editor])

  const add = (next: Line[]) => {
    setLines(old => {
      let all = old
      for (const l of next) all = l.clear ? [] : [...all, l]
      return all.slice(-SHOWN)
    })
  }

  const submit = async (command: string) => {
    const own = session.current
    if (!own || busy || disabled) return
    setBusy(true)
    setOptions('')
    const prompt = view?.prompt
    try {
      if (!own.host.alive) await own.host.call({ type: 'open', setup, log: own.code })
      const next = await own.host.call<View>({ type: 'exec', input: command }, { timeout: COMMAND_TIMEOUT })
      if (session.current !== own) return
      if (next.incomplete) { setInput(`${command}\n`); return }
      setError('')
      setView(next)
      setInput('')
      cursor.current = null
      add(next.entries.map(e => ({ ...e, prompt })))
      if (command.trim() && !next.editor) history.current.push(command.replace(/\s+$/, ''))
      if (next.editor) setEditor({ ...next.editor, value: next.editor.text })
      if (next.log !== undefined) {
        own.code = join(own.code, next.log)
        onChange(own.code)
      }
    } catch (e) {
      if (session.current !== own || e instanceof Cancelled) return
      if (e instanceof Timeout) {
        add([{ input: command, prompt, out: [{ fd: 2, text: 'Команда выполнялась слишком долго и остановлена. Она не сохранена.\n' }] }])
        setInput('')
      } else setError(failure(e))
    } finally {
      if (session.current === own) setBusy(false)
    }
  }

  const complete = async () => {
    const own = session.current
    if (!own?.host.alive || busy) return
    const line = input
    try {
      const r = await own.host.call<Completion>({ type: 'complete', line }, { timeout: COMMAND_TIMEOUT })
      if (session.current !== own) return
      setInput(now => now === line ? r.line : now)
      setOptions(r.options.slice(0, 50).join('  '))
    } catch { /* дополнение необязательно */ }
  }

  const recall = (step: -1 | 1) => {
    const list = history.current
    const from = cursor.current ?? list.length
    const to = from + step
    if (to < 0 || to > list.length) return
    if (cursor.current === null) draft.current = input
    cursor.current = to === list.length ? null : to
    setInput(to === list.length ? draft.current : list[to]!)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    if (e.nativeEvent.isComposing) return
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void submit(input) }
    else if (e.key === 'ArrowUp' && !el.value.slice(0, el.selectionStart).includes('\n') && !e.shiftKey) { e.preventDefault(); recall(-1) }
    else if (e.key === 'ArrowDown' && !el.value.slice(el.selectionEnd).includes('\n') && !e.shiftKey) { e.preventDefault(); recall(1) }
    // Пустая строка не перехватывает Tab: с клавиатуры можно уйти из терминала.
    else if (e.key === 'Tab' && !e.shiftKey && input.trim() && el.selectionStart === input.length) { e.preventDefault(); void complete() }
    else if (e.key === 'Escape') { setInput(''); setOptions(''); cursor.current = null }
    else if (e.key === 'c' && e.ctrlKey && el.selectionStart === el.selectionEnd) { e.preventDefault(); setInput(''); cursor.current = null }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setLines([]) }
  }

  const edited = (value: string) => { setInput(value); setOptions(''); cursor.current = null }
  const type = (text: string) => {
    const el = field.current
    if (!el || disabled) return
    el.setRangeText(text, el.selectionStart, el.selectionEnd, 'end')
    edited(el.value)
    el.focus()
  }
  const press = (action: () => void) => { action(); field.current?.focus() }

  const closeEditor = () => { refocus.current = true; setEditor(null) }
  const save = () => {
    if (!editor || busy || disabled) return
    closeEditor()
    void submit(editorCommand(editor.command, editor.value))
  }

  const prompt = view?.prompt ?? { dir: '~/project', branch: null }
  const hint = comments(task.starter)

  return (
    <div className="git-term">
      {editor ? (
        <div className="git-editor" role="group" aria-labelledby={`${id}t`}>
          <p id={`${id}t`} className="git-editor-title">Редактор: {editor.title}</p>
          <p id={`${id}h`} className="git-editor-hint">{editor.hint} Ctrl или ⌘ + Enter сохраняет, Esc отменяет.</p>
          <textarea
            autoFocus aria-label="Текст в редакторе" aria-describedby={`${id}h`} value={editor.value} rows={Math.min(18, Math.max(8, editor.value.split('\n').length + 1))}
            spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off"
            onChange={e => { setEditor({ ...editor, value: e.target.value }) }}
            onKeyDown={e => {
              if (e.key === 'Escape') { e.preventDefault(); closeEditor() }
              else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save() }
            }}
          />
          <p className="actions">
            <button type="button" className="button small" disabled={disabled} onClick={save}>Сохранить</button>
            <button type="button" className="button small quiet" onClick={closeEditor}>Отмена</button>
          </p>
        </div>
      ) : (
        <div ref={screen} className="git-screen" onClick={() => { if (!window.getSelection()?.toString()) field.current?.focus() }}>
          {hint.map((h, i) => <p key={i} className="git-comment"># {h}</p>)}
          <div role="log" aria-label="Вывод терминала" tabIndex={0}>
            {lines.map((l, i) => (
              <div key={i} className="git-entry">
                <pre className="git-command">{l.prompt ? <Prompt prompt={l.prompt} /> : <span className="git-prompt">$</span>} {l.input}</pre>
                {l.out.map((c, j) => <pre key={j} data-error={c.fd === 2 || undefined}>{c.text.replace(/\n$/, '')}</pre>)}
              </div>
            ))}
          </div>
          <p className="git-comment" aria-live="polite">{options}</p>
          <div className="git-input">
            <label htmlFor={`${id}i`}><Prompt prompt={prompt} /><span className="visually-hidden"> Команда</span></label>
            <textarea
              id={`${id}i`} ref={field} value={input} rows={input.split('\n').length} readOnly={disabled} aria-busy={busy}
              spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" enterKeyHint="send" placeholder={lines.length ? '' : 'команда'}
              onChange={e => {
                const el = e.target
                const kind = (e.nativeEvent as InputEvent).inputType
                const fixed = kind === 'insertText' || kind === 'insertReplacementText' ? straightenValue(input, el.value) : null
                if (fixed) { el.value = fixed.value; el.setSelectionRange(fixed.caret, fixed.caret) }
                edited(el.value)
              }}
              onKeyDown={onKeyDown}
            />
          </div>
        </div>
      )}
      {!editor && (
        <div className="symbols" role="toolbar" aria-label="Символы для кода" onPointerDown={e => { e.preventDefault() }} onMouseDown={e => { e.preventDefault() }}>
          <button type="button" aria-label="Дополнить (Tab)" disabled={disabled} onClick={() => { press(() => { if (input.trim()) void complete() }) }}>Tab</button>
          <button type="button" aria-label="Предыдущая команда" disabled={disabled} onClick={() => { press(() => { recall(-1) }) }}>↑</button>
          <button type="button" aria-label="Следующая команда" disabled={disabled} onClick={() => { press(() => { recall(1) }) }}>↓</button>
          {SYMBOLS.map(c => <button key={c} type="button" aria-label={`Вставить ${c}`} disabled={disabled} onClick={() => { type(c) }}>{c}</button>)}
        </div>
      )}
      {error && <p className="notice error" role="alert">{error}</p>}
      <details className="git-repo">
        <summary>Что в репозитории</summary>
        {view?.repo ? (
          <>
            <p>Коммиты</p>
            <pre tabIndex={0}>{view.repo.graph || 'пока нет'}</pre>
            <p>Файлы (git status -s -b)</p>
            <pre tabIndex={0}>{view.repo.status || 'нет данных'}</pre>
          </>
        ) : <p>В этой папке нет репозитория.</p>}
      </details>
      <p className="keys">Enter выполняет, ↑ и ↓ листают историю, Tab дополняет. Файл правит команда nano.</p>
    </div>
  )
}
