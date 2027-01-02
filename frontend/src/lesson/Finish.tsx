import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import type { CourseDetail, LessonPayload } from '../api/types'
import { courseSteps, isDone, lessonDone, lessonsToday, moduleLessons, percent } from '../lib/learning'
import { reviewPool } from '../lib/practice'
import { plural } from '../lib/text'
import { useProgress } from '../state/progress'
import { Bar } from '../ui/common'
import { GuestNote } from './GuestNote'

/** autoFocus в React не работает для ссылок. */
function MainLink({ to, children }: { to: string; children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => { ref.current?.focus({ preventScroll: true }) }, [])
  return <Link ref={ref} className="button large" to={to}>{children}</Link>
}

/** Экран после последнего шага. Кнопка следующего урока в фокусе, поэтому Enter ведёт дальше. */
export function Finish({ data, course }: { data: LessonPayload; course?: CourseDetail }) {
  const { items } = useProgress()
  const { lesson, next } = data
  const slug = data.course.slug
  const left = lesson.steps.filter(s => !isDone(items, slug, lesson.slug, s.key))
  const nextHref = next && `/courses/${slug}/${next.slug}`

  if (left.length) {
    return (
      <section className="finish">
        <h2>Осталось немного</h2>
        <p>Чтобы завершить урок, пройдите ещё {plural(left.length, 'шаг', 'шага', 'шагов')}:</p>
        <ul>{left.map(s => <li key={s.key}><Link to={`/courses/${slug}/${lesson.slug}/${s.key}`}>{s.title}</Link></li>)}</ul>
        <p className="actions">
          <MainLink to={`/courses/${slug}/${lesson.slug}/${left[0]!.key}`}>Вернуться к шагу</MainLink>
          {nextHref && <Link className="button large quiet" to={nextHref}>Следующий урок</Link>}
        </p>
      </section>
    )
  }
  const index = course?.modules.findIndex(m => m.slug === data.module.slug) ?? -1
  const module = course?.modules[index]
  const count = module && moduleLessons(items, slug, module)
  const moduleDone = !!count && count.done === count.total
  const nextModule = moduleDone ? course?.modules[index + 1] : undefined
  const steps = course && courseSteps(items, course)
  const courseDone = !!steps && steps.done === steps.total
  const today = course ? lessonsToday(items, [course]) : 0
  return (
    <section className="finish" data-module={moduleDone || undefined}>
      <h2>{courseDone ? 'Курс пройден' : moduleDone ? `Модуль «${data.module.title}» пройден` : 'Урок пройден'}</h2>
      <p className="learned">{lesson.summary}</p>
      {module && count && (
        <div className="module-track">
          <p>{moduleDone ? `Все ${plural(count.total, 'урок', 'урока', 'уроков')} модуля` : `Модуль «${module.title}»: ${count.done} из ${count.total}`}</p>
          <ol aria-hidden="true">{module.lessons.map(l => <li key={l.slug} data-done={lessonDone(items, slug, l) || undefined} data-current={l.slug === lesson.slug || undefined} />)}</ol>
        </div>
      )}
      {steps && <p className="module-line"><span>Весь курс: {percent(steps)}%</span><Bar count={steps} label="Шаги курса" /></p>}
      {today > 1 && <p className="muted">Сегодня в этом курсе: {plural(today, 'урок', 'урока', 'уроков')}.</p>}
      <p className="actions">
        {nextHref ? (
          <MainLink to={nextHref}>Следующий урок</MainLink>
        ) : <MainLink to={courseDone ? '/#courses' : `/courses/${slug}`}>{courseDone ? 'Выбрать другой курс' : 'К содержанию курса'}</MainLink>}
        {moduleDone && <Link className="button large quiet" to={`/courses/${slug}/summary/${data.module.slug}`}>Конспект модуля</Link>}
        {moduleDone && course && reviewPool(items, course).length > 0 && <Link className="button large quiet" to={`/courses/${slug}/review`}>Повторить вопросы</Link>}
      </p>
      {next && <p className="muted">{nextModule ? `Дальше модуль «${nextModule.title}»: ` : 'Дальше: '}{next.title}</p>}
      <GuestNote from={`/courses/${slug}/${lesson.slug}/${lesson.steps.at(-1)!.key}?finish`} />
    </section>
  )
}
