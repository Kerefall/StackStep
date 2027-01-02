import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { adminApi, type CourseInput } from '../api'
import type { Language } from '../api/types'
import { useResource } from '../lib/resource'
import { LANGUAGE_NAMES, plural } from '../lib/text'
import { Dialog, Field, LoadError, Loading } from '../ui/common'
import { ActionError, changed, OrderButtons, SLUG_HINT, useAction } from './shared'

const SLUG_PATTERN = '[a-z0-9]+(-[a-z0-9]+)*'

export function CourseFields({ value, onChange }: { value: CourseInput; onChange: (v: CourseInput) => void }) {
  const set = (patch: Partial<CourseInput>) => { onChange({ ...value, ...patch }) }
  return (
    <>
      <Field label="Название"><input required maxLength={200} value={value.title} onChange={e => { set({ title: e.target.value }) }} /></Field>
      <Field label="Адрес (slug)" hint={SLUG_HINT}><input required pattern={SLUG_PATTERN} value={value.slug} onChange={e => { set({ slug: e.target.value }) }} /></Field>
      <Field label="Описание"><textarea required rows={3} value={value.description} onChange={e => { set({ description: e.target.value }) }} /></Field>
      <div className="field-row">
        <Field label="Язык"><select value={value.language} onChange={e => { set({ language: e.target.value as Language }) }}>
          {Object.entries(LANGUAGE_NAMES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select></Field>
        <Field label="Уровень"><input required value={value.level} onChange={e => { set({ level: e.target.value }) }} /></Field>
      </div>
    </>
  )
}

export default function Courses() {
  const { data, error, reload } = useResource('admin:courses', adminApi.courses)
  const [draft, setDraft] = useState<CourseInput | null>(null)
  const create = useAction(), order = useAction()
  const navigate = useNavigate()
  if (!data) return error ? <LoadError error={error} retry={reload} /> : <Loading />
  const ids = data.map(c => c.id)
  return (
    <>
      <div className="title-row"><h1>Курсы</h1>
        <button type="button" className="button" onClick={() => { setDraft({ slug: '', title: '', description: '', language: 'go', level: 'С нуля' }) }}>Новый курс</button></div>
      <ActionError error={order.error} />
      {!data.length && <p>Курсов пока нет.</p>}
      <ul className="admin-list">
        {data.map((c, i) => (
          <li key={c.id} data-lang={c.language}>
            <OrderButtons ids={ids} index={i} name={c.title} disabled={order.busy} onOrder={next => void order.act(async () => { await adminApi.orderCourses(next); changed() })} />
            <div><Link to={`/admin/courses/${c.id}`}>{c.title}</Link>
              <p className="muted">{LANGUAGE_NAMES[c.language] ?? c.language} · {plural(c.lessonCount, 'урок', 'урока', 'уроков')} · {c.published ? 'опубликован' : 'черновик'}{c.edited ? ' · изменён в админке' : ''}</p></div>
          </li>
        ))}
      </ul>
      <Dialog open={!!draft} onClose={() => { setDraft(null) }} title="Новый курс">
        {draft && (
          <form className="stack" onSubmit={e => {
            e.preventDefault()
            void create.act(async () => { const c = await adminApi.createCourse(draft); changed(); await navigate(`/admin/courses/${c.id}`) })
          }}>
            <CourseFields value={draft} onChange={setDraft} />
            <ActionError error={create.error} />
            <button className="button" disabled={create.busy}>Создать черновик</button>
          </form>
        )}
      </Dialog>
    </>
  )
}
