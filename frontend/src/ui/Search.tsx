import { useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import type { CourseSummary } from '../api/types'
import { failed, forget, useResources } from '../lib/resource'
import { searchLessons } from '../lib/search'
import { plural } from '../lib/text'

const SHOWN = 20

/** Поиск по всем курсам. Содержание курсов загружается только когда полем начали пользоваться. */
export function Search({ courses }: { courses: CourseSummary[] }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const wanted = active ? courses.map(c => ({ key: `course:${c.slug}`, loader: () => api.course(c.slug) })) : []
  const loaded = useResources(wanted)
  const broken = wanted.filter(w => failed(w.key))
  const loading = loaded.length + broken.length < wanted.length
  const q = query.trim()
  const typed = q.length >= 2
  const found = typed ? searchLessons(loaded, q) : []
  const shown = found.slice(0, SHOWN)

  const status = !typed ? ''
    : found.length ? `Найдено: ${plural(found.length, 'урок', 'урока', 'уроков')}.${found.length > SHOWN ? ` Показаны первые ${SHOWN}, уточните запрос.` : ''}${loading ? ' Ищем дальше…' : ''}`
      : loading ? 'Ищем…' : 'Ничего не нашлось. Попробуйте другое слово.'

  const keys = (e: KeyboardEvent) => {
    const links = [...list.current?.querySelectorAll('a') ?? []]
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      setQuery('')
      input.current?.focus()
    } else if (e.key === 'ArrowDown' && links.length) {
      e.preventDefault()
      links[Math.min(at + 1, links.length - 1)]!.focus()
    } else if (e.key === 'ArrowUp' && at >= 0) {
      e.preventDefault()
      ;(links[at - 1] ?? input.current)?.focus()
    } else if (e.key === 'Enter' && at < 0) links[0]?.click()
  }

  return (
    <div className="search" role="search" onKeyDown={keys}>
      <input ref={input} type="search" value={query} placeholder="Найти урок: JOIN, замыкание…" aria-label="Поиск по всем курсам"
        onFocus={() => { setActive(true) }} onChange={e => { setActive(true); setQuery(e.target.value) }} />
      <p className="muted search-status" role="status">{status}</p>
      {typed && broken.length > 0 && (
        <p className="notice">Часть курсов не загрузилась. <button type="button" className="link-button" onClick={() => { for (const w of broken) forget(w.key) }}>Повторить</button></p>
      )}
      {shown.length > 0 && (
        <ul ref={list} className="search-results">
          {shown.map(({ course, module, lesson }) => (
            <li key={`${course.slug}/${lesson.slug}`} data-lang={course.language}>
              <Link to={`/courses/${course.slug}/${lesson.slug}`}>
                <span className="search-place">{course.title} · {module.title}</span>
                <span className="search-title">{lesson.title}</span>
                <span className="search-summary">{lesson.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
