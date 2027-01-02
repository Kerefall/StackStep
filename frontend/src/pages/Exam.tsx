import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { CourseDetail, Language, Step } from '../api/types'
import { CodeStep } from '../lesson/CodeStep'
import { lessonTitle, PracticeGate } from '../lesson/PracticeGate'
import { StatusLine } from '../lesson/RunView'
import { useLessons } from '../lesson/useLessons'
import { buildTicket, examModules, lasting, moduleDone, parseTicket, perTab, remember, refKey, verdicts, type Ticket, type TicketItem } from '../lib/practice'
import { gradeQuiz } from '../lib/quiz'
import { plural } from '../lib/text'
import { loadRunner } from '../runners/registry'
import type { RunStatus } from '../runners/types'
import { useProgress } from '../state/progress'
import { Loading } from '../ui/common'
import CodeBlock from '../ui/highlight'
import { Markdown } from '../ui/Markdown'
import '../styles/practice.css'

/** Язык подсветки кода. */
const FENCE: Record<Language, string> = { go: 'go', js: 'javascript', react: 'javascript', sql: 'sql', python: 'python', csharp: 'csharp', git: 'bash' }

type Quiz = Extract<Step, { type: 'quiz' }>
type Code = Extract<Step, { type: 'code' }>
type Entry = { item: TicketItem; step: Quiz | Code; index: number }
type Update = (fn: (t: Ticket) => Ticket) => void

const patchItem = (t: Ticket, index: number, patch: Partial<TicketItem>): Ticket =>
  ({ ...t, items: t.items.map((x, i) => i === index ? { ...x, ...patch } : x) })

export default function ExamPage() {
  return <PracticeGate>{(course, owner) => <Exam course={course} owner={owner} />}</PracticeGate>
}

function Exam({ course, owner }: { course: CourseDetail; owner: string }) {
  const key = `stackstep:exam:${owner}:${course.slug}`
  const [ticket, setTicket] = useState(() => parseTicket(perTab.read(key)))
  const latest = useRef(ticket)
  /** Пишет в хранилище сразу, а не после отрисовки: редактор досылает код, когда вкладка уже закрывается. */
  const save = (next: Ticket | null) => {
    latest.current = next
    perTab.write(key, next && JSON.stringify(next))
    setTicket(next)
  }
  const update: Update = fn => { if (latest.current) save(fn(latest.current)) }
  /** Билет получен только что: фокус переходит на него. После перезагрузки не трогаем. */
  const [started, setStarted] = useState(false)
  return (
    <div className="lesson practice" data-lang={course.language} data-wide={(ticket?.phase === 'solving' && ticket.items[ticket.current]?.type === 'code') || undefined}>
      <title>{`Тренажёр к зачёту — ${course.title} — StackStep`}</title>
      <p className="lang-name"><Link to={`/courses/${course.slug}`}>{course.title}</Link></p>
      <h1>Тренажёр к зачёту</h1>
      {ticket
        ? <Run course={course} owner={owner} ticket={ticket} update={update} close={() => { save(null) }} focus={started} read={() => latest.current!} />
        : <Setup course={course} focus={started} start={t => { setStarted(true); save(t) }} />}
    </div>
  )
}

function Setup({ course, start, focus }: { course: CourseDetail; start: (t: Ticket) => void; focus: boolean }) {
  const { items } = useProgress()
  const modules = examModules(course)
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set(modules.filter(m => moduleDone(items, course.slug, m)).map(m => m.slug)))
  const [minutes, setMinutes] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (focus) heading.current?.focus() }, [])
  const all = picked.size === modules.length
  const toggle = (slug: string) => {
    const next = new Set(picked)
    if (!next.delete(slug)) next.add(slug)
    setPicked(next)
  }
  return (
    <form onSubmit={e => {
      e.preventDefault()
      const ticket = buildTicket(course, picked)
      if (ticket.length) start({ phase: 'solving', items: ticket, current: 0, deadline: minutes ? Date.now() + minutes * 60_000 : undefined })
    }}>
      <h2 ref={heading} tabIndex={-1}>Что будет в билете</h2>
      <p>До 5 вопросов по теории и 2 задачи с кодом из выбранных модулей. Подсказок, решений и помощника нет, пока вы не нажмёте «Завершить». Прогресс уроков не меняется.</p>
      <fieldset className="practice-modules">
        <legend>Модули</legend>
        <label className="practice-check"><input type="checkbox" checked={all} onChange={() => { setPicked(new Set(all ? [] : modules.map(m => m.slug))) }} /><span><strong>Выбрать все</strong></span></label>
        {modules.map(m => (
          <label key={m.slug} className="practice-check">
            <input type="checkbox" checked={picked.has(m.slug)} onChange={() => { toggle(m.slug) }} />
            <span>{course.modules.indexOf(m) + 1}. {m.title}{moduleDone(items, course.slug, m) && <span className="muted"> · пройден</span>}</span>
          </label>
        ))}
      </fieldset>
      <p><label>Таймер <select value={minutes} onChange={e => { setMinutes(Number(e.target.value)) }}>
        <option value={0}>выключен</option>
        {[20, 30, 45, 60].map(n => <option key={n} value={n}>{n} минут</option>)}
      </select></label></p>
      <p className="actions">
        <button className="button large" disabled={!picked.size}>Получить билет</button>
        <Link className="button large quiet" to={`/courses/${course.slug}`}>К курсу</Link>
      </p>
      <p className="muted" role="status">{picked.size ? `Выбрано: ${plural(picked.size, 'модуль', 'модуля', 'модулей')}` : 'Выберите хотя бы один модуль.'}</p>
    </form>
  )
}

interface RunProps { course: CourseDetail; owner: string; ticket: Ticket; update: Update; close: () => void; focus: boolean; read: () => Ticket }

function Run({ course, owner, ticket, update, close, focus, read }: RunProps) {
  const { lessons, ready, failed, retry } = useLessons(course.slug, ticket.items.map(i => i.lesson))
  if (failed) {
    return (
      <div className="notice error" role="alert">
        <p>Не весь билет загрузился.</p>
        <p className="actions"><button type="button" className="button small" onClick={retry}>Повторить</button><button type="button" className="link-button" onClick={close}>Отказаться от билета</button></p>
      </div>
    )
  }
  if (!ready) return <Loading what="Собираем билет…" />
  const entries = ticket.items.flatMap((item, index): Entry[] => {
    const step = lessons.get(item.lesson)?.lesson.steps.find(s => s.key === item.step)
    return step && step.type !== 'theory' && step.type === item.type ? [{ item, step, index }] : []
  })
  // Урок переделали, пока билет лежал в хранилище.
  if (!entries.length) return <><p>Эти материалы изменились, билет больше не открыть.</p><p><button type="button" className="button" onClick={close}>Новый билет</button></p></>
  if (ticket.phase === 'done') return <Results course={course} entries={entries} close={close} />
  if (ticket.phase === 'checking') return <Checking owner={owner} course={course.slug} entries={entries} update={update} read={read} />
  return <Solving course={course} entries={entries} ticket={ticket} update={update} close={close} focus={focus} />
}

function Clock({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => { const t = setInterval(() => { setNow(Date.now()) }, 1000); return () => { clearInterval(t) } }, [])
  const left = Math.max(0, Math.ceil((deadline - now) / 1000))
  return (
    <p className="practice-clock">
      <span role="timer">{left ? `Осталось ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Время вышло'}</span>
      <span className="visually-hidden" role="status">{!left ? 'Время вышло. Можно дорешать и нажать «Завершить».' : left <= 60 ? 'Осталась одна минута.' : ''}</span>
    </p>
  )
}

const answered = ({ item, step }: Entry) => step.type === 'quiz' ? !!item.chosen?.length : item.code !== undefined && item.code !== step.data.starter

function Solving({ course, entries, ticket, update, close, focus }: { course: CourseDetail; entries: Entry[]; ticket: Ticket; update: Update; close: () => void; focus: boolean }) {
  const at = Math.max(0, entries.findIndex(e => e.index >= ticket.current))
  const entry = entries[at]!
  const { item, step, index } = entry
  const [ask, setAsk] = useState<'finish' | 'leave' | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(focus)
  useEffect(() => { if (moved.current) heading.current?.focus() }, [at])
  const go = (i: number) => { moved.current = true; setAsk(null); update(t => ({ ...t, current: entries[i]!.index })) }
  const finish = () => { update(t => ({ ...t, phase: 'checking' })) }
  const left = entries.filter(e => !answered(e)).length
  const name = (e: Entry) => e.step.type === 'quiz' ? 'Вопрос' : 'Задача'
  return (
    <>
      {ticket.deadline && <Clock deadline={ticket.deadline} />}
      <nav aria-label="Задания билета">
        <ol className="practice-items">
          {entries.map((e, i) => (
            <li key={refKey(e.item)}>
              <button type="button" data-answered={answered(e) || undefined} aria-current={i === at ? 'step' : undefined}
                aria-label={`${name(e)} ${i + 1}${answered(e) ? ', есть ответ' : ''}`} onClick={() => { go(i) }}>{i + 1}</button>
            </li>
          ))}
        </ol>
      </nav>
      <h2 ref={heading} tabIndex={-1} className="step-title">{name(entry)} {at + 1} из {entries.length}</h2>
      <div key={refKey(item)}>
        {step.type === 'quiz'
          ? <Question step={step} chosen={item.chosen ?? []} onChoose={chosen => { update(t => patchItem(t, index, { chosen })) }} />
          : <CodeStep bare data={step.data} completed={false} draft={item.code ?? null} onPass={() => undefined}
              onDraft={code => { update(t => patchItem(t, index, { code })) }}
              onChecked={(code, report) => { update(t => patchItem(t, index, { checked: { code, passed: report.passed } })) }} />}
      </div>
      <footer className="step-footer">
        <button type="button" className="button quiet" disabled={!at} onClick={() => { go(at - 1) }}>Назад</button>
        <button type="button" className="button quiet" disabled={at === entries.length - 1} onClick={() => { go(at + 1) }}>Дальше</button>
      </footer>
      <div className="practice-end">
        {ask === null ? (
          <p className="actions">
            <button type="button" className="button" onClick={() => { if (left) setAsk('finish'); else finish() }}>Завершить</button>
            <button type="button" className="link-button" onClick={() => { setAsk('leave') }}>Отказаться от билета</button>
          </p>
        ) : (
          <div role="group" aria-label={ask === 'finish' ? 'Завершить билет?' : 'Отказаться от билета?'}>
            <p>{ask === 'finish' ? `Без ответа: ${left} из ${entries.length}. Всё равно завершить?` : 'Ответы в этом билете пропадут.'}</p>
            <p className="actions">
              <button type="button" className="button small" autoFocus onClick={ask === 'finish' ? finish : close}>{ask === 'finish' ? 'Завершить' : 'Отказаться'}</button>
              <button type="button" className="button small quiet" onClick={() => { setAsk(null) }}>Вернуться к билету</button>
            </p>
          </div>
        )}
        <p className="muted">Курс «{course.title}». Билет переживёт случайное обновление страницы, пока открыта эта вкладка.</p>
      </div>
    </>
  )
}

function Question({ step, chosen, onChoose }: { step: Quiz; chosen: number[]; onChoose?: (chosen: number[]) => void }) {
  const { data } = step
  const reveal = !onChoose
  return (
    <div className="quiz">
      <fieldset>
        <legend><Markdown text={data.question} /></legend>
        {!reveal && <p className="muted">{data.multiple ? 'Может быть несколько верных ответов.' : 'Один верный ответ.'}</p>}
        {data.options.map((o, i) => {
          const mine = chosen.includes(i)
          return (
            <div key={i} className="option" data-tone={!reveal ? undefined : o.correct ? 'right' : mine ? 'wrong' : undefined}>
              <label>
                <input type={data.multiple ? 'checkbox' : 'radio'} name={step.key} checked={mine} disabled={reveal}
                  onChange={e => { onChoose?.(!data.multiple ? [i] : e.target.checked ? [...chosen, i] : chosen.filter(x => x !== i)) }} />
                <span><Markdown text={o.text} compact /></span>
              </label>
              {reveal && <div className="explanation"><strong>{o.correct ? 'Верно.' : 'Неверно.'}</strong>{mine && ' Ваш выбор.'} {o.explanation && <Markdown text={o.explanation} compact />}</div>}
            </div>
          )
        })}
      </fieldset>
    </div>
  )
}

const right = ({ item, step }: Entry) => step.type === 'quiz' ? gradeQuiz(step.data, new Set(item.chosen)) : !!item.checked?.passed

/** Проверяет задачи, код которых менялся после последней проверки. */
function Checking({ owner, course, entries, update, read }: { owner: string; course: string; entries: Entry[]; update: Update; read: () => Ticket }) {
  const [now, setNow] = useState<{ n: number; of: number; status?: RunStatus; language?: Code['data']['language'] }>({ n: 0, of: 0 })
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  // Свежие ответы берутся прямо из билета: редактор досылает код, уже закрываясь.
  const fresh = () => entries.map(e => ({ ...e, item: read().items[e.index]! }))
  const finish = () => {
    for (const e of fresh()) if (e.step.type === 'quiz' && e.item.chosen?.length) remember(lasting, owner, course, e.item, right(e))
    update(t => ({ ...t, phase: 'done' }))
  }
  useEffect(() => {
    heading.current?.focus()
    const stop = new AbortController()
    const timer = setTimeout(() => {
      void (async () => {
        const left = fresh().filter(e => e.step.type === 'code' && answered(e) && e.item.checked?.code !== e.item.code)
        for (const [i, e] of left.entries()) {
          const { data } = e.step as Code
          const code = e.item.code!
          const show = (status?: RunStatus) => { if (!stop.signal.aborted) setNow({ n: i + 1, of: left.length, status, language: data.language }) }
          show()
          const runner = await loadRunner(data.language)
          const report = await runner.run({ mode: 'check', task: data, code }, { signal: stop.signal, onStatus: show })
          if (stop.signal.aborted) return
          update(t => patchItem(t, e.index, { checked: { code, passed: report.passed } }))
        }
        finish()
      })().catch(() => { if (!stop.signal.aborted) setError(true) })
    })
    return () => { clearTimeout(timer); stop.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])
  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>Проверяем ответы</h2>
      {error ? (
        <div className="notice error" role="alert">
          <p>Не удалось запустить проверку кода.</p>
          <p className="actions">
            <button type="button" className="button small" onClick={() => { setError(false); setAttempt(attempt + 1) }}>Повторить</button>
            <button type="button" className="link-button" onClick={finish}>Показать итоги без проверки</button>
          </p>
        </div>
      ) : now.language && <><p role="status">Задача {now.n} из {now.of}</p><StatusLine status={now.status} language={now.language} /></>}
    </section>
  )
}

function Results({ course, entries, close }: { course: CourseDetail; entries: Entry[]; close: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  const { repeat, solid } = verdicts(entries.map(e => ({ lesson: e.item.lesson, right: right(e) })))
  const links = (slugs: string[]) => (
    <ul className="practice-lessons">{slugs.map(s => <li key={s}><Link to={`/courses/${course.slug}/${s}`}>{lessonTitle(course, s)}</Link></li>)}</ul>
  )
  const state = (e: Entry) => {
    if (right(e)) return e.step.type === 'quiz' ? 'Верно' : 'Решено'
    if (!answered(e)) return 'Без ответа'
    if (e.step.type === 'quiz') return 'Неверно'
    return e.item.checked?.code === e.item.code ? 'Не решено' : 'Не проверено'
  }
  return (
    <section>
      <h2 ref={heading} tabIndex={-1}>Разбор билета</h2>
      <p role="status">{repeat.length ? 'Ниже список того, что стоит повторить.' : 'Всё в этом билете получилось, повторять нечего.'}</p>
      {solid.length > 0 && <><h3>Получается уверенно</h3>{links(solid)}</>}
      {repeat.length > 0 && <><h3>Стоит повторить</h3>{links(repeat)}</>}
      <ol className="practice-results">
        {entries.map((e, i) => (
          <li key={refKey(e.item)} data-right={right(e)}>
            <h3>{i + 1}. {e.step.type === 'quiz' ? 'Вопрос' : 'Задача'}: <span className="practice-state">{state(e)}</span></h3>
            <p><Link to={`/courses/${course.slug}/${refKey(e.item)}`}>{lessonTitle(course, e.item.lesson)}: {e.step.title}</Link></p>
            {e.step.type === 'quiz' ? <Question step={{ ...e.step, key: refKey(e.item) }} chosen={e.item.chosen ?? []} /> : (
              <details>
                <summary>Условие и эталонное решение</summary>
                <Markdown text={e.step.data.statement} />
                {answered(e) && <><p>Ваш код:</p><CodeBlock code={e.item.code!.trimEnd()} lang={FENCE[e.step.data.language]} label="Ваш код" /></>}
                <p>Один из вариантов решения:</p>
                <CodeBlock code={e.step.data.solution.trimEnd()} lang={FENCE[e.step.data.language]} label="Эталонное решение" />
              </details>
            )}
          </li>
        ))}
      </ol>
      <p className="actions">
        <button type="button" className="button" onClick={close}>Новый билет</button>
        <Link className="button quiet" to={`/courses/${course.slug}`}>К курсу</Link>
      </p>
    </section>
  )
}
