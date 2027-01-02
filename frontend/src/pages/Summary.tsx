import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api } from '../api'
import type { ModuleOutline } from '../api/types'
import { runLimited } from '../lib/pool'
import { useResource } from '../lib/resource'
import { LoadError, Loading } from '../ui/common'
import { Markdown } from '../ui/Markdown'
import NotFound from './NotFound'

interface Theory { key: string; title: string; markdown: string }
type Texts = Record<string, Theory[] | 'failed'>

export default function SummaryPage() {
  const { course: slug, module: moduleSlug } = useParams() as { course: string; module: string }
  const { data: course, error, reload } = useResource(`course:${slug}`, () => api.course(slug))
  if (!course) return error ? <LoadError error={error} retry={reload} notFound="Такого курса нет" /> : <Loading what="Загружаем конспект…" />
  const index = course.modules.findIndex(m => m.slug === moduleSlug)
  const module = course.modules[index]
  if (!module) return <NotFound />
  return (
    <div className="page summary" data-lang={course.language}>
      <title>{`Конспект: ${module.title} — ${course.title} — StackStep`}</title>
      <p className="lang-name"><Link to={`/courses/${slug}`}>{course.title}</Link></p>
      <h1>Конспект: {index + 1}. {module.title}</h1>
      <Lessons key={`${slug}/${moduleSlug}`} course={slug} module={module} />
    </div>
  )
}

function Lessons({ course, module }: { course: string; module: ModuleOutline }) {
  const [texts, setTexts] = useState<Texts>({})
  const [shown, setShown] = useState(false)
  const [busy, setBusy] = useState(false)
  const gone = useRef(false)
  useEffect(() => { gone.current = false; return () => { gone.current = true } }, [])
  const failures = module.lessons.filter(l => texts[l.slug] === 'failed').length

  const load = async () => {
    setShown(true)
    setBusy(true)
    const left = module.lessons.filter(l => !texts[l.slug] || texts[l.slug] === 'failed')
    await runLimited(left, 4, async l => {
      let result: Texts[string]
      try {
        const { lesson } = await api.lesson(course, l.slug)
        result = lesson.steps.flatMap(s => s.type === 'theory' ? [{ key: s.key, title: s.title, markdown: s.data.markdown }] : [])
      } catch { result = 'failed' }
      setTexts(t => ({ ...t, [l.slug]: result }))
    }, () => gone.current)
    setBusy(false)
  }

  return (
    <>
      <p className="actions summary-tools">
        <button type="button" className="button" aria-disabled={busy} onClick={() => { if (busy) return; if (shown) setShown(false); else void load() }}>
          {busy ? 'Загружаем…' : shown ? 'Скрыть теорию' : 'Показать теорию'}
        </button>
        <button type="button" className="button quiet" disabled={busy} onClick={() => { print() }}>Распечатать</button>
      </p>
      <p className="muted summary-status" role="status">{!shown ? '' : busy ? 'Загружаем теорию…' : failures ? '' : 'Теория загружена.'}</p>
      {shown && !busy && failures > 0 && (
        <p className="notice summary-tools" role="alert">Не все тексты загрузились. <button type="button" className="link-button" onClick={() => void load()}>Повторить</button></p>
      )}
      <ol className="summary-lessons">
        {module.lessons.map(l => {
          const theory = texts[l.slug]
          return (
            <li key={l.slug}>
              <h2><Link to={`/courses/${course}/${l.slug}`}>{l.title}</Link></h2>
              <p>{l.summary}</p>
              {shown && Array.isArray(theory) && theory.map(t => (
                <section key={t.key}>
                  <h3>{t.title}</h3>
                  <Markdown text={t.markdown} />
                </section>
              ))}
            </li>
          )
        })}
      </ol>
    </>
  )
}
