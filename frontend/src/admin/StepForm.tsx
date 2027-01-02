import { lazy, Suspense, useState } from 'react'
import type { Check, CodeData, QuizData, Step } from '../api/types'
import { CodeStep } from '../lesson/CodeStep'
import { QuizStep } from '../lesson/QuizStep'
import { ReportView, StatusLine } from '../lesson/RunView'
import { useRun } from '../lesson/useRun'
import { Field } from '../ui/common'
import { Markdown } from '../ui/Markdown'
import { checkKinds, newCheck } from './steps'

const Editor = lazy(() => import('../ui/Editor'))
const KINDS: Record<Check['kind'], string> = { stdout: 'Сравнить вывод', harness: 'Код проверки', sql: 'Сравнить результат запроса', git: 'Состояние репозитория' }

const noop = () => undefined

function Text({ label, hint, value, onChange, rows = 8 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return <Field label={label} hint={hint}><textarea className="mono" rows={rows} value={value} spellCheck={false} onChange={e => { onChange(e.target.value) }} /></Field>
}

function CodeField({ label, language, value, onChange }: { label: string; language: CodeData['language']; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field"><span className="field-label">{label}</span>
      <div className="workbench"><Suspense fallback={<div className="editor-loading">Открываем редактор…</div>}><Editor label={label} language={language} value={value} onChange={onChange} /></Suspense></div>
    </div>
  )
}

function QuizForm({ data, onChange }: { data: QuizData; onChange: (d: QuizData) => void }) {
  const setOption = (i: number, patch: Partial<QuizData['options'][number]>) => {
    onChange({
      ...data,
      options: data.options.map((o, j) => j === i ? { ...o, ...patch } : patch.correct && !data.multiple ? { ...o, correct: false } : o),
    })
  }
  return (
    <>
      <Text label="Вопрос" hint="Markdown" rows={4} value={data.question} onChange={question => { onChange({ ...data, question }) }} />
      <label className="check"><input type="checkbox" checked={data.multiple} onChange={e => { onChange({ ...data, multiple: e.target.checked }) }} /> Можно выбрать несколько вариантов</label>
      {data.options.map((o, i) => (
        <fieldset key={i} className="option-form">
          <legend>Вариант {i + 1}</legend>
          <Field label="Текст"><textarea rows={2} value={o.text} onChange={e => { setOption(i, { text: e.target.value }) }} /></Field>
          <Field label="Почему верно или неверно"><textarea rows={2} value={o.explanation} onChange={e => { setOption(i, { explanation: e.target.value }) }} /></Field>
          <div className="actions">
            <label className="check"><input type={data.multiple ? 'checkbox' : 'radio'} checked={o.correct} onChange={e => { setOption(i, { correct: e.target.checked }) }} /> Верный</label>
            <button type="button" className="link-button danger" disabled={data.options.length <= 2} onClick={() => { onChange({ ...data, options: data.options.filter((_, j) => j !== i) }) }}>Убрать вариант</button>
          </div>
        </fieldset>
      ))}
      <p><button type="button" className="button small quiet" onClick={() => { onChange({ ...data, options: [...data.options, { text: '', correct: false, explanation: '' }] }) }}>Добавить вариант</button></p>
    </>
  )
}

function GitVerify({ value, onChange }: { value: unknown[]; onChange: (v: unknown[]) => void }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2))
  const [error, setError] = useState('')
  return (
    <Field label="Условия проверки (JSON)" hint="Формат описан в tools/checkers/README.md" error={error}>
      <textarea className="mono" rows={10} spellCheck={false} value={text} onChange={e => {
        setText(e.target.value)
        try {
          const v = JSON.parse(e.target.value) as unknown
          if (!Array.isArray(v)) throw new Error()
          setError(''); onChange(v)
        } catch { setError('Нужен корректный JSON-массив. Пока он с ошибкой, сохраняется прошлая версия.') }
      }} />
    </Field>
  )
}

function CheckForm({ data, onChange }: { data: CodeData; onChange: (c: Check) => void }) {
  const { check, language } = data
  const kinds = checkKinds(language)
  return (
    <>
      <Field label="Как проверять"><select value={check.kind} onChange={e => { onChange(newCheck(e.target.value as Check['kind'])) }}>
        {(kinds.includes(check.kind) ? kinds : [check.kind, ...kinds]).map(k => <option key={k} value={k}>{KINDS[k]}</option>)}
      </select></Field>
      {check.kind === 'stdout' && <>
        {check.tests.map((t, i) => {
          const set = (patch: Partial<typeof t>) => { onChange({ ...check, tests: check.tests.map((x, j) => j === i ? { ...x, ...patch } : x) }) }
          return (
            <fieldset key={i} className="option-form">
              <legend>Тест {i + 1}</legend>
              <Field label="Название"><input value={t.name} onChange={e => { set({ name: e.target.value }) }} /></Field>
              <div className="compare">
                {language !== 'js' && <Text label="Ввод" rows={4} value={t.stdin ?? ''} onChange={stdin => { set({ stdin }) }} />}
                <Text label="Ожидаемый вывод" rows={4} value={t.expected} onChange={expected => { set({ expected }) }} />
              </div>
              <button type="button" className="link-button danger" disabled={check.tests.length <= 1} onClick={() => { onChange({ ...check, tests: check.tests.filter((_, j) => j !== i) }) }}>Убрать тест</button>
            </fieldset>
          )
        })}
        <p><button type="button" className="button small quiet" onClick={() => { onChange({ ...check, tests: [...check.tests, { name: `Тест ${check.tests.length + 1}`, stdin: '', expected: '' }] }) }}>Добавить тест</button></p>
      </>}
      {check.kind === 'harness' && <CodeField label="Код проверки" language={language} value={check.code} onChange={code => { onChange({ ...check, code }) }} />}
      {check.kind === 'sql' && <>
        <CodeField label="Подготовка базы" language="sql" value={check.setup} onChange={setup => { onChange({ ...check, setup }) }} />
        <Text label="Запрос для проверки" hint="Нужен, если задача меняет данные. Пусто: сравнивается результат самого решения." rows={3} value={check.verify ?? ''} onChange={v => { onChange({ ...check, verify: v || undefined }) }} />
        <label className="check"><input type="checkbox" checked={!!check.ordered} onChange={e => { onChange({ ...check, ordered: e.target.checked }) }} /> Порядок строк важен</label>
      </>}
      {check.kind === 'git' && <>
        <Text label="Подготовка репозитория" hint="Команды, по одной на строку" value={check.setup} onChange={setup => { onChange({ ...check, setup }) }} />
        <GitVerify value={check.verify} onChange={verify => { onChange({ ...check, verify }) }} />
      </>}
    </>
  )
}

function SolutionCheck({ data }: { data: CodeData }) {
  const run = useRun()
  const [starter, setStarter] = useState<'unknown' | 'ok' | 'passes'>('unknown')
  const task = { language: data.language, starter: data.starter, solution: data.solution, check: data.check }
  const check = async () => {
    setStarter('unknown')
    // Исходный код проверяется первым, чтобы на экране остался отчёт о решении.
    const s = await run.start({ mode: 'check', task, code: data.starter })
    if (s) setStarter(s.passed ? 'passes' : 'ok')
    await run.start({ mode: 'check', task, code: data.solution })
  }
  return (
    <div className="solution-check">
      <p className="actions"><button type="button" className="button quiet" onClick={() => { if (run.busy) run.stop(); else void check() }}>{run.busy ? 'Остановить' : 'Проверить решение'}</button></p>
      {run.busy && <StatusLine status={run.status} language={data.language} />}
      <div aria-live="polite">
        {run.error && <p className="notice error">{run.error}</p>}
        {!run.busy && starter === 'passes' && <p className="notice error">Исходный код уже проходит проверку: задача решится без изменений.</p>}
        {!run.busy && run.report && <ReportView report={run.report} />}
      </div>
    </div>
  )
}

function CodeForm({ data, onChange }: { data: CodeData; onChange: (d: CodeData) => void }) {
  const set = (patch: Partial<CodeData>) => { onChange({ ...data, ...patch }) }
  return (
    <>
      <Text label="Условие" hint="Markdown" value={data.statement} onChange={statement => { set({ statement }) }} />
      <CodeField label="Исходный код" language={data.language} value={data.starter} onChange={starter => { set({ starter }) }} />
      <CodeField label="Решение" language={data.language} value={data.solution} onChange={solution => { set({ solution }) }} />
      <CheckForm data={data} onChange={check => { set({ check }) }} />
      <SolutionCheck data={data} />
      <h4>Подсказки</h4>
      {data.hints.map((h, i) => (
        <div key={i} className="hint-form">
          <Field label={`Подсказка ${i + 1}`}><textarea rows={2} value={h} onChange={e => { set({ hints: data.hints.map((x, j) => j === i ? e.target.value : x) }) }} /></Field>
          <button type="button" className="link-button danger" onClick={() => { set({ hints: data.hints.filter((_, j) => j !== i) }) }}>Убрать</button>
        </div>
      ))}
      <p><button type="button" className="button small quiet" onClick={() => { set({ hints: [...data.hints, ''] }) }}>Добавить подсказку</button></p>
    </>
  )
}

function Preview({ step }: { step: Step }) {
  return (
    <div className="step-preview">
      <h2 className="step-title">{step.title || 'Без заголовка'}</h2>
      {step.type === 'theory' && <Markdown text={step.data.markdown} />}
      {step.type === 'quiz' && <QuizStep data={step.data} completed={false} onPass={noop} />}
      {step.type === 'code' && <CodeStep data={step.data} draft={null} completed={false} onDraft={noop} onPass={noop} />}
    </div>
  )
}

export function StepForm({ step, onChange }: { step: Step; onChange: (s: Step) => void }) {
  const [preview, setPreview] = useState(false)
  return (
    <div className="step-form stack">
      <div className="switch" role="group" aria-label="Вид">
        <button type="button" aria-pressed={!preview} onClick={() => { setPreview(false) }}>Редактор</button>
        <button type="button" aria-pressed={preview} onClick={() => { setPreview(true) }}>Как увидит ученик</button>
      </div>
      {preview ? <Preview step={step} /> : <>
        <div className="field-row">
          <Field label="Заголовок"><input value={step.title} onChange={e => { onChange({ ...step, title: e.target.value }) }} /></Field>
          <Field label="Ключ" hint="По нему хранится прогресс учеников"><input value={step.key} onChange={e => { onChange({ ...step, key: e.target.value }) }} /></Field>
        </div>
        {step.type === 'theory' && <Text label="Текст" hint="Markdown, разделы начинаются с ##" rows={18} value={step.data.markdown} onChange={markdown => { onChange({ ...step, data: { markdown } }) }} />}
        {step.type === 'quiz' && <QuizForm data={step.data} onChange={data => { onChange({ ...step, data }) }} />}
        {step.type === 'code' && <CodeForm data={step.data} onChange={data => { onChange({ ...step, data }) }} />}
      </>}
    </div>
  )
}
