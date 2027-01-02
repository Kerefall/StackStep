import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { CodeData } from '../api/types'
import { previews, workspaces } from '../runners/registry'
import type { Report } from '../runners/types'
import { fitsServer } from '../state/progress'
import CodeBlock from '../ui/highlight'
import { Markdown } from '../ui/Markdown'
import { ReportView, StatusLine } from './RunView'
import { useRun } from './useRun'

const Editor = lazy(() => import('../ui/Editor'))
const workspaceViews = Object.fromEntries(Object.entries(workspaces).map(([k, load]) => [k, lazy(load)]))
const previewViews = Object.fromEntries(Object.entries(previews).map(([k, load]) => [k, lazy(load)]))

const FENCE = { go: 'go', js: 'javascript', react: 'javascript', sql: 'sql', python: 'python', csharp: 'csharp', git: 'bash' } as const

interface Props {
  data: CodeData
  /** Сохранённый черновик. */
  draft: string | null
  completed: boolean
  onDraft: (code: string) => void
  onPass: () => void
  /** Открывает помощника. Не задан, если помощник выключен. */
  onHelp?: (snapshot: { code: string; report?: Report; explainError?: boolean }) => void
  /** Без подсказок и решения: для тренажёра к зачёту. */
  bare?: boolean
  onChecked?: (code: string, report: Report) => void
}

function Hints({ hints }: { hints: string[] }) {
  const [shown, setShown] = useState(0)
  if (!hints.length) return null
  return (
    <div className="hints">
      <ol aria-live="polite">{hints.slice(0, shown).map((h, i) => <li key={i}><Markdown text={h} /></li>)}</ol>
      {shown < hints.length && (
        <button type="button" className="link-button" onClick={() => { setShown(shown + 1) }}>
          {shown ? 'Следующая подсказка' : 'Показать подсказку'}{hints.length > 1 ? ` (${shown + 1} из ${hints.length})` : ''}
        </button>
      )}
    </div>
  )
}

function Solution({ code, lang }: { code: string; lang: string }) {
  const [state, setState] = useState<'hidden' | 'ask' | 'shown'>('hidden')
  if (state === 'shown') return <div className="solution"><p>Один из вариантов решения:</p><CodeBlock code={code.trimEnd()} lang={lang} label="Решение" /></div>
  if (state === 'ask') {
    return (
      <div className="solution" role="group" aria-label="Показать решение?">
        <p>Открыть готовый код? Если есть идея, сначала проверьте её.</p>
        <p className="actions">
          <button type="button" className="button small" autoFocus onClick={() => { setState('shown') }}>Открыть решение</button>
          <button type="button" className="button small quiet" onClick={() => { setState('hidden') }}>Попробую ещё</button>
        </p>
      </div>
    )
  }
  return <button type="button" className="link-button" onClick={() => { setState('ask') }}>Показать решение</button>
}

export function CodeStep({ data, draft, completed, onDraft, onPass, onHelp, bare, onChecked }: Props) {
  const { language, check, starter } = data
  const [code, setCode] = useState(draft || starter)
  const inputs = check.kind === 'stdout' ? check.tests.map(t => t.stdin ?? '').filter(Boolean) : []
  const [stdin, setStdin] = useState(inputs[0] ?? '')
  const [confirmReset, setConfirmReset] = useState(false)
  const run = useRun()
  const [failed, setFailed] = useState<Report>()
  const results = useRef<HTMLDivElement>(null)
  const pending = useRef<{ code: string; save: (code: string) => void; timer: ReturnType<typeof setTimeout> } | null>(null)
  const task = useMemo(() => ({ language: data.language, starter: data.starter, solution: data.solution, check: data.check }), [data])

  const flush = () => {
    const p = pending.current
    if (!p) return
    clearTimeout(p.timer)
    pending.current = null
    p.save(p.code)
  }
  useEffect(() => {
    const onHide = () => { if (document.hidden) flush() }
    document.addEventListener('visibilitychange', onHide, true)
    return () => { document.removeEventListener('visibilitychange', onHide, true); flush() }
  }, [])
  const change = (next: string) => {
    setCode(next)
    if (pending.current) clearTimeout(pending.current.timer)
    pending.current = { code: next, save: onDraft, timer: setTimeout(flush, 500) }
  }

  // У harness для компилируемых языков нет самостоятельной программы, у git и react свой вид запуска.
  const canRun = check.kind === 'stdout' || check.kind === 'sql' || (check.kind === 'harness' && (language === 'js' || language === 'python'))
  const start = async (mode: 'check' | 'run') => {
    if (run.busy) return
    flush()
    const report = await run.start({ mode, task, code, stdin })
    if (report?.passed) onPass()
    if (report && mode === 'check') onChecked?.(code, report)
    if (report && mode === 'check') setFailed(report.passed ? undefined : report)
    if (report) requestAnimationFrame(() => { results.current?.scrollIntoView({ block: 'nearest' }) })
  }
  const Workspace = workspaceViews[language]
  const Preview = previewViews[language]
  const label = language === 'git' ? 'Терминал' : 'Редактор кода'

  return (
    <div className="task" data-lang={language}>
      <div className="task-text">
        <Markdown text={data.statement} />
        {!bare && <><Hints hints={data.hints} /><Solution code={data.solution} lang={FENCE[language]} /></>}
        {onHelp && <p className="ask-help"><button type="button" className="button small quiet" onClick={() => { onHelp({ code, report: failed }) }}>Спросить помощника</button></p>}
      </div>
      <div className="task-work">
        <div className="workbench">
          <Suspense fallback={<div className="editor-loading">Открываем {language === 'git' ? 'терминал' : 'редактор'}…</div>}>
            {Workspace
              ? <Workspace task={task} code={code} onChange={change} disabled={run.busy} />
              : <Editor language={language} value={code} onChange={change} onSubmit={() => void start('check')} label={label} errorLine={run.report?.problem?.line ?? run.report?.tests.find(t => t.problem?.line)?.problem?.line} />}
          </Suspense>
          <div className="toolbar">
            <button type="button" className="button" onClick={() => { if (run.busy) run.stop(); else void start('check') }}>{run.busy ? 'Остановить' : 'Проверить'}</button>
            {canRun && <button type="button" className="button quiet" disabled={run.busy} onClick={() => void start('run')}>Запустить</button>}
            {code !== starter && !confirmReset && <button type="button" className="link-button push" disabled={run.busy} onClick={() => { setConfirmReset(true) }}>{language === 'git' ? 'Начать заново' : 'Вернуть исходный код'}</button>}
            {confirmReset && (
              <span className="push confirm-inline" role="group" aria-label="Сбросить изменения?">Ваш вариант удалится.
                <button type="button" className="link-button" autoFocus onClick={() => { change(starter); run.clear(); setFailed(undefined); setConfirmReset(false) }}>Сбросить</button>
                <button type="button" className="link-button" onClick={() => { setConfirmReset(false) }}>Отмена</button>
              </span>
            )}
          </div>
          {!Workspace && <p className="keys">Ctrl или ⌘ + Enter проверяет решение. Чтобы выйти из редактора клавишей Tab, сначала нажмите Esc.</p>}
          {!fitsServer(code) && <p className="notice">Код длиннее 64 КБ и не сохранится в аккаунте.</p>}
        </div>
        {inputs.length > 0 && (
          <details className="stdin"><summary>Ввод для кнопки «Запустить»</summary>
            <textarea value={stdin} onChange={e => { setStdin(e.target.value) }} rows={4} spellCheck={false} aria-label="Ввод программы" /></details>
        )}
        <div ref={results} className="results">
          {run.busy && <StatusLine status={run.status} language={language} />}
          <div aria-live="polite">
            {run.error && <p className="notice error">{run.error}</p>}
            {run.report && <ReportView report={run.report} />}
            {onHelp && run.report?.mode === 'check' && !run.report.passed && (
              <button type="button" className="link-button" onClick={() => { onHelp({ code, report: run.report, explainError: true }) }}>Разобрать ошибку с помощником</button>
            )}
          </div>
          {!run.busy && !run.report && !run.error && completed && <p className="muted">Вы уже решили эту задачу.</p>}
        </div>
        {Preview && <div className="preview"><Suspense fallback={<p className="muted">Открываем просмотр…</p>}><Preview code={code} /></Suspense></div>}
      </div>
    </div>
  )
}
