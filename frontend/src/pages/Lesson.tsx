import { lazy, Suspense, useEffect, useState, type ComponentProps } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router'
import { api } from '../api'
import type { Step } from '../api/types'
import type { Help } from '../lesson/Assistant'
import { CodeStep } from '../lesson/CodeStep'
import { Finish } from '../lesson/Finish'
import { QuizStep } from '../lesson/QuizStep'
import { courseSteps, isDone, moduleLessons, percent } from '../lib/learning'
import { preload, useResource } from '../lib/resource'
import { STEP_NAMES } from '../lib/text'
import { progress, useProgress } from '../state/progress'
import { Bar, Dialog, LoadError, Loading } from '../ui/common'
import { Markdown } from '../ui/Markdown'
import { Outline } from '../ui/Outline'

const Assistant = lazy(() => import('../lesson/Assistant'))

export default function LessonPage() {
  const { course: slug, lesson: lessonSlug, step: stepKey } = useParams() as { course: string; lesson: string; step?: string }
  const finished = new URLSearchParams(useLocation().search).has('finish')
  const navigate = useNavigate()
  const [contents, setContents] = useState(false)
  const { data, error, reload } = useResource(`lesson:${slug}/${lessonSlug}`, () => api.lesson(slug, lessonSlug))
  const { data: outline } = useResource(`course:${slug}`, () => api.course(slug))
  const { items, ready, unsynced } = useProgress()
  // Если запрос не удался, помощника просто нет.
  const { data: ai } = useResource('assistant', api.assistantInfo)
  const [help, setHelp] = useState<Help | null>(null)
  const [helped, setHelped] = useState(false)
  const nextSlug = data?.next?.slug
  useEffect(() => {
    // Загружаем следующий урок заранее, чтобы он открылся сразу.
    if (finished && nextSlug) preload(`lesson:${slug}/${nextSlug}`, () => api.lesson(slug, nextSlug))
  }, [finished, nextSlug, slug])

  if (!data || !ready) return error ? <LoadError error={error} retry={reload} notFound="Такого урока нет" /> : <Loading what="Загружаем урок…" />
  const { lesson, course, module } = data
  const base = `/courses/${slug}/${lessonSlug}`
  const done = (s: { key: string }) => isDone(items, slug, lessonSlug, s.key)
  if (!lesson.steps.length) {
    return <div className="page narrow"><h1>{lesson.title}</h1><p>В этом уроке пока нет шагов.</p><p><Link to={`/courses/${slug}`}>К содержанию курса</Link></p></div>
  }
  const index = lesson.steps.findIndex(s => s.key === stepKey)
  if (index < 0) return <Navigate replace to={`${base}/${(lesson.steps.find(s => !done(s)) ?? lesson.steps[0]!).key}`} />
  const step = lesson.steps[index]!
  const last = index === lesson.steps.length - 1
  const ref = { course: slug, lesson: lessonSlug, step: step.key }
  const complete = () => { progress.update(ref, { completed: true }) }
  const forward = () => {
    if (step.type === 'theory') complete()
    void navigate(last ? `${base}/${step.key}?finish` : `${base}/${lesson.steps[index + 1]!.key}`)
  }
  const currentModule = outline?.modules.find(m => m.slug === module.slug)
  const moduleCount = currentModule && moduleLessons(items, slug, currentModule)
  const total = outline && courseSteps(items, outline)
  const isCode = step.type === 'code' && !finished
  const ok = done(step)
  const chatKey = `${slug}/${lessonSlug}/${step.key}`
  const shown = !!help && !finished && `${help.course}/${help.lesson}/${help.step}` === chatKey
  if (help && !shown) setHelp(null)
  const onHelp = ai?.enabled
    ? (snapshot: Pick<Help, 'code' | 'report' | 'explainError'> = {}) => { setHelped(true); setHelp({ ...ref, type: step.type, ...snapshot }) }
    : undefined

  return (
    <div className="lesson" data-lang={course.language} data-wide={isCode || undefined}>
      <title>{`${lesson.title} — ${course.title} — StackStep`}</title>
      <div className="lesson-bar">
        <div className="lesson-place">
          <Link to={`/courses/${slug}`}>{course.title}</Link>
          <span className="lesson-module">{module.title}</span>
          <button type="button" className="link-button" onClick={() => { setContents(true) }}>Содержание</button>
        </div>
        <div className="lesson-counts">
          {moduleCount && <span><span>Модуль {moduleCount.done}/{moduleCount.total}</span><Bar count={moduleCount} label="Уроки модуля" /></span>}
          {total && <span><span>Курс {percent(total)}%</span><Bar count={total} label="Шаги курса" /></span>}
        </div>
      </div>
      <header className="lesson-head">
        <h1>{lesson.title}</h1>
        <nav aria-label="Шаги урока">
          <ol className="steps">
            {lesson.steps.map((s, i) => (
              <li key={s.key} data-done={done(s) || undefined}>
                <Link to={`${base}/${s.key}`} aria-current={i === index && !finished ? 'step' : undefined}
                  aria-label={`Шаг ${i + 1}, ${STEP_NAMES[s.type].toLowerCase()}: ${s.title}${done(s) ? ', пройден' : ''}`}>
                  <span className="step-fill" /><span className="step-name">{STEP_NAMES[s.type]}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </header>
      {unsynced && <p className="notice" role="status">Нет связи с сервером. Прогресс сохранён в браузере и отправится позже.</p>}
      {finished ? <Finish data={data} course={outline} /> : (
        <>
          <article key={step.key} className="step">
            <h2 className="step-title">{step.title}</h2>
            <StepBody step={step} completed={ok} draft={items.get(`${slug}/${lessonSlug}/${step.key}`)?.code ?? null}
              onDraft={code => { progress.update(ref, { code }) }} onPass={complete} onHelp={onHelp} />
            {onHelp && step.type !== 'code' && <p className="ask-help"><button type="button" className="button small quiet" onClick={() => { onHelp() }}>Спросить помощника</button></p>}
          </article>
          <footer className="step-footer">
            {index > 0 ? <Link className="button quiet" to={`${base}/${lesson.steps[index - 1]!.key}`}>Назад</Link>
              : data.prev ? <Link className="button quiet" to={`/courses/${slug}/${data.prev.slug}`}>Прошлый урок</Link> : <span />}
            <button type="button" className={step.type === 'theory' || ok ? 'button' : 'button quiet'} onClick={forward}>
              {step.type !== 'theory' && !ok ? 'Пропустить' : last ? 'Завершить урок' : 'Дальше'}
            </button>
          </footer>
        </>
      )}
      <Dialog open={contents} onClose={() => { setContents(false) }} title={course.title} className="drawer">
        {outline ? <Outline course={outline} currentLesson={lessonSlug} openModule={module.slug} onNavigate={() => { setContents(false) }} /> : <Loading />}
      </Dialog>
      {ai?.enabled && helped && (
        <Suspense fallback={null}>
          <Assistant chatKey={chatKey} help={shown ? help : null} provider={ai.provider} onClose={() => { setHelp(null) }} />
        </Suspense>
      )}
    </div>
  )
}

interface BodyProps {
  step: Step
  completed: boolean
  draft: string | null
  onDraft: (c: string) => void
  onPass: () => void
  onHelp: ComponentProps<typeof CodeStep>['onHelp']
}

function StepBody({ step, completed, draft, onDraft, onPass, onHelp }: BodyProps) {
  switch (step.type) {
    case 'theory': return <Markdown text={step.data.markdown} />
    case 'quiz': return <QuizStep data={step.data} completed={completed} onPass={onPass} />
    case 'code': return <CodeStep data={step.data} completed={completed} draft={draft} onDraft={onDraft} onPass={onPass} onHelp={onHelp} />
  }
}
