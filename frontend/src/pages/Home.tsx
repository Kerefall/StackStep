import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { CourseSummary } from '../api/types'
import { coursesToday, lastActivity, lessonsToday, moduleLessons, nextStep, percent } from '../lib/learning'
import { useResource, useResources } from '../lib/resource'
import { LANGUAGE_NAMES, plural } from '../lib/text'
import type { Report } from '../runners/types'
import { useProgress } from '../state/progress'
import { SNIPPETS } from '../ui/catalog'
import { Bar, LoadError, Loading } from '../ui/common'
import { Search } from '../ui/Search'

const CodeBlock = lazy(() => import('../ui/highlight'))

const DEMO = `const words = ['стек', 'шаг', 'код']

for (const [i, word] of words.entries()) {
  console.log(i + 1, word.toUpperCase())
}`

function Code({ code, lang, label }: { code: string; lang: string; label: string }) {
  return <Suspense fallback={<figure className="code-block"><pre><code>{code}</code></pre></figure>}><CodeBlock code={code} lang={lang} label={label} /></Suspense>
}

function Demo() {
  const [report, setReport] = useState<Report | null>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'failed'>('idle')
  const run = async () => {
    setState('busy')
    try {
      const { runner } = await import('../runners/js')
      setReport(await runner.run({ mode: 'run', code: DEMO, task: { language: 'js', starter: '', solution: '', check: { kind: 'stdout', tests: [] } } }))
      setState('idle')
    } catch { setState('failed') }
  }
  return (
    <section className="demo" data-lang="js" aria-label="Пример: код выполняется в браузере">
      <Code code={DEMO} lang="javascript" label="Пример программы на JavaScript" />
      <div className="demo-output">
        <button type="button" className="button small" onClick={() => void run()} disabled={state === 'busy'}>Запустить</button>
        <pre role="status">{state === 'failed' ? 'Не удалось запустить.' : report ? report.problem?.title ?? report.output : 'Здесь появится вывод'}</pre>
      </div>
    </section>
  )
}

export function Resume() {
  const { items, ready } = useProgress()
  const last = lastActivity(items)
  const course = useResource(last ? `course:${last.course}` : null, () => api.course(last!.course))
  const today = useResources(coursesToday(items).map(slug => ({ key: `course:${slug}`, loader: () => api.course(slug) })))
  if (!ready || !last || !course.data) return null
  const c = course.data
  const next = nextStep(items, c)
  const done = lessonsToday(items, today)
  return (
    <section className="resume" data-lang={c.language} aria-label="Продолжить обучение">
      <div>
        <p className="resume-course">{c.title}</p>
        {next ? <h2>{next.lesson.title}</h2> : <h2>Курс пройден</h2>}
        {next && <ModuleLine title={next.module.title} count={moduleLessons(items, c.slug, next.module)} />}
        {done > 0 && <p className="muted">Сегодня: {plural(done, 'урок пройден', 'урока пройдено', 'уроков пройдено')}</p>}
      </div>
      {next
        ? <Link className="button large" to={`/courses/${c.slug}/${next.lesson.slug}/${next.step}`}>Продолжить</Link>
        : <Link className="button large quiet" to="/#courses">Выбрать другой курс</Link>}
    </section>
  )
}

export function ModuleLine({ title, count }: { title: string; count: { done: number; total: number } }) {
  return <p className="module-line"><span>{title}: {count.done} из {count.total}</span><Bar count={count} label={`Уроки модуля «${title}»`} /></p>
}

function CourseRow({ course, done }: { course: CourseSummary; done: number }) {
  const count = { done: Math.min(done, course.stepCount), total: course.stepCount }
  const snippet = SNIPPETS[course.language]
  return (
    <li className="course-row" data-lang={course.language}>
      <div>
        <p className="lang-name">{LANGUAGE_NAMES[course.language] ?? course.language}</p>
        <h3><Link to={`/courses/${course.slug}`}>{course.title}</Link></h3>
        <p>{course.description}</p>
        <p className="muted">{plural(course.lessonCount, 'урок', 'урока', 'уроков')} · {course.level}</p>
        {done > 0 && <p className="module-line"><span>Пройдено {percent(count)}%</span><Bar count={count} label={`Прогресс курса «${course.title}»`} /></p>}
      </div>
      {snippet && <Code code={snippet.code} lang={snippet.lang} label={`Пример кода: ${LANGUAGE_NAMES[course.language]}`} />}
    </li>
  )
}

export default function HomePage() {
  const { data, error, reload } = useResource('courses', api.courses)
  const { items } = useProgress()
  const counts = new Map<string, number>()
  for (const i of items.values()) if (i.completed) counts.set(i.course, (counts.get(i.course) ?? 0) + 1)
  return (
    <div className="page home">
      <title>StackStep — бесплатные курсы программирования</title>
      {items.size > 0 ? <><h1 className="visually-hidden">StackStep</h1><Resume /></> : (
        <section className="intro">
          <div>
            <h1>Программирование короткими уроками</h1>
            <p>Урок занимает 4–8 минут: одна мысль, пример и задача. Код запускается прямо в браузере, ничего устанавливать не нужно.</p>
            <p>Все курсы бесплатные. Начать можно без регистрации.</p>
          </div>
          <Demo />
        </section>
      )}
      <section id="courses" aria-labelledby="courses-title">
        <h2 id="courses-title">Курсы</h2>
        {!!data?.length && <Search courses={data} />}
        {data ? (
          data.length ? <ul className="course-list">{data.map(c => <CourseRow key={c.slug} course={c} done={counts.get(c.slug) ?? 0} />)}</ul>
            : <p>Курсы ещё не опубликованы. Загляните позже.</p>
        ) : error ? <LoadError error={error} retry={reload} /> : <Loading what="Загружаем курсы…" />}
      </section>
    </div>
  )
}
