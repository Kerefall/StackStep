import { Link, useParams } from 'react-router'
import { api } from '../api'
import { courseSteps, lessonsToday, moduleLessons, nextStep, percent, skippedSteps } from '../lib/learning'
import { reviewPool } from '../lib/practice'
import { useResource } from '../lib/resource'
import { LANGUAGE_NAMES, plural, STEP_NAMES } from '../lib/text'
import { useProgress } from '../state/progress'
import { useSession } from '../state/session'
import { Bar, LoadError, Loading } from '../ui/common'
import { Outline } from '../ui/Outline'
import { ModuleLine } from './Home'

export default function CoursePage() {
  const slug = useParams().course!
  const { data: course, error, reload } = useResource(`course:${slug}`, () => api.course(slug))
  const { items, ready } = useProgress()
  const { user } = useSession()
  if (!course) return error ? <LoadError error={error} retry={reload} notFound="Такого курса нет" /> : <Loading what="Загружаем курс…" />
  const next = nextStep(items, course)
  const steps = courseSteps(items, course)
  const today = lessonsToday(items, [course])
  const skipped = ready ? skippedSteps(items, course) : []
  const unsolved = skipped.reduce((n, x) => n + x.steps.length, 0)
  const total = course.modules.reduce((n, m) => n + m.lessons.length, 0)
  return (
    <div className="page course" data-lang={course.language}>
      <title>{`${course.title} — StackStep`}</title>
      <header className="course-head">
        <p className="lang-name">{LANGUAGE_NAMES[course.language] ?? course.language}</p>
        <h1>{course.title}</h1>
        <p className="lead">{course.description}</p>
        <p className="muted">{plural(course.modules.length, 'модуль', 'модуля', 'модулей')}, {plural(total, 'урок', 'урока', 'уроков')} · {course.level}</p>
      </header>
      {total > 0 && ready && (
        <section className="resume" aria-label="Ваш прогресс">
          <div>
            {next ? <><p className="resume-course">{next.started ? 'Следующий шаг' : 'Первый урок'}</p><h2>{next.lesson.title}</h2></> : <h2>Курс пройден</h2>}
            {next?.started && <ModuleLine title={next.module.title} count={moduleLessons(items, course.slug, next.module)} />}
            {steps.done > 0 && <p className="module-line"><span>Весь курс: {percent(steps)}%</span><Bar count={steps} label="Шаги курса" /></p>}
            {today > 0 && <p className="muted">Сегодня: {plural(today, 'урок пройден', 'урока пройдено', 'уроков пройдено')}</p>}
          </div>
          {next && <Link className="button large" to={`/courses/${course.slug}/${next.lesson.slug}/${next.step}`}>{next.started ? 'Продолжить' : 'Начать курс'}</Link>}
        </section>
      )}
      {user === null && steps.done > 0 && <p className="muted guest-note">Прогресс хранится в этом браузере. <Link to="/register" state={{ from: `/courses/${course.slug}` }}>Создайте аккаунт</Link>, чтобы заниматься на разных устройствах.</p>}
      {total > 0 && ready && (
        <p className="actions">
          {reviewPool(items, course).length > 0 && <Link className="button quiet" to={`/courses/${course.slug}/review`}>Повторить пройденное</Link>}
          <Link className="button quiet" to={`/courses/${course.slug}/exam`}>Тренажёр к зачёту</Link>
        </p>
      )}
      {unsolved > 0 && (
        <details className="skipped">
          <summary>Остались без решения ({unsolved})</summary>
          <ul>
            {skipped.map(({ lesson, steps }) => (
              <li key={lesson.slug}>
                <p>{lesson.title}</p>
                <ul>
                  {steps.map(s => <li key={s.key}><Link to={`/courses/${course.slug}/${lesson.slug}/${s.key}`}>{STEP_NAMES[s.type]}: {s.title}</Link></li>)}
                </ul>
              </li>
            ))}
          </ul>
        </details>
      )}
      <h2>Содержание</h2>
      {total ? <Outline course={course} openModule={next?.module.slug} /> : <p>В курсе пока нет уроков.</p>}
    </div>
  )
}
