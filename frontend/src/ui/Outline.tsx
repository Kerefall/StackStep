import { useState } from 'react'
import { Link } from 'react-router'
import type { CourseDetail } from '../api/types'
import { lessonSteps, moduleLessons } from '../lib/learning'
import { matchesLesson } from '../lib/search'
import { useProgress } from '../state/progress'

/** Содержание курса: свёрнутые модули, у каждого счётчик, открыт текущий. */
export function Outline({ course, currentLesson, openModule, onNavigate }: {
  course: CourseDetail; currentLesson?: string; openModule?: string; onNavigate?: () => void
}) {
  const { items } = useProgress()
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const many = course.modules.length > 4
  const isOpen = (slug: string) => !!q || (toggled[slug] ?? (slug === openModule || !many))
  const allOpen = course.modules.every(m => isOpen(m.slug))
  const numbers = new Map(course.modules.flatMap(m => m.lessons).map((l, i) => [l.slug, i + 1]))
  const modules = course.modules
    .map((m, i) => ({ m, n: i + 1, lessons: q ? m.lessons.filter(l => matchesLesson(l, m.title, q)) : m.lessons }))
    .filter(x => !q || x.lessons.length)
  return (
    <div className="outline" data-lang={course.language}>
      {many && (
        <div className="outline-tools">
          <input type="search" value={query} onChange={e => { setQuery(e.target.value) }} placeholder="Найти урок" aria-label="Найти урок" />
          <button type="button" className="link-button" disabled={!!q} onClick={() => { setToggled(Object.fromEntries(course.modules.map(m => [m.slug, !allOpen]))) }}>
            {allOpen ? 'Свернуть все' : 'Развернуть все'}
          </button>
        </div>
      )}
      {!modules.length && <p className="muted">Ничего не нашлось.</p>}
      <ol className="modules">
        {modules.map(({ m, n, lessons }) => {
          const count = moduleLessons(items, course.slug, m)
          const open = isOpen(m.slug)
          const id = `module-${m.slug}`
          return (
            <li key={m.slug} data-done={count.total > 0 && count.done === count.total || undefined}>
              <h3>
                <button type="button" aria-expanded={open} aria-controls={id} onClick={() => { setToggled({ ...toggled, [m.slug]: !open }) }}>
                  <svg className="chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="m4 2 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.800" /></svg>
                  <span className="module-title">{n}. {m.title}</span>
                  <span className="module-count" aria-label={`пройдено ${count.done} из ${count.total}`}>{count.done}/{count.total}</span>
                </button>
              </h3>
              <ol id={id} className="lessons" hidden={!open}>
                {open && lessons.map(l => {
                  const c = lessonSteps(items, course.slug, l)
                  const state = c.total && c.done === c.total ? 'done' : c.done ? 'partial' : 'new'
                  return (
                    <li key={l.slug} data-state={state}>
                      <Link to={`/courses/${course.slug}/${l.slug}`} aria-current={l.slug === currentLesson ? 'page' : undefined} onClick={onNavigate}>
                        <span className="line-no" aria-hidden="true">{numbers.get(l.slug)}</span>
                        <span className="lesson-title">{l.title}</span>
                        <span className="lesson-meta">{state === 'done' ? 'пройден' : state === 'partial' ? `${c.done} из ${c.total}` : `${l.minutes} мин`}</span>
                      </Link>
                    </li>
                  )
                })}
              </ol>
              {open && <p className="module-summary"><Link to={`/courses/${course.slug}/summary/${m.slug}`} aria-label={`Конспект модуля «${m.title}»`} onClick={onNavigate}>Конспект модуля</Link></p>}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
