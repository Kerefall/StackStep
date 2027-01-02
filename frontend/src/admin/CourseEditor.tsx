import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { adminApi, type CourseInput, type LessonInput } from '../api'
import type { AdminCourseDetail, AdminModule } from '../api/types'
import { useResource } from '../lib/resource'
import { plural } from '../lib/text'
import { Dialog, Field, LoadError, Loading } from '../ui/common'
import { CourseFields } from './Courses'
import { ActionError, changed, ConfirmButton, OrderButtons, SLUG_HINT, useAction, useUnsaved } from './shared'

const SLUG_PATTERN = '[a-z0-9]+(-[a-z0-9]+)*'

export function LessonFields({ value, onChange }: { value: LessonInput; onChange: (v: LessonInput) => void }) {
  const set = (patch: Partial<LessonInput>) => { onChange({ ...value, ...patch }) }
  return (
    <>
      <Field label="Название"><input required maxLength={200} value={value.title} onChange={e => { set({ title: e.target.value }) }} /></Field>
      <Field label="Краткое содержание" hint="Одно предложение. Показывается в конце урока как итог."><input required value={value.summary} onChange={e => { set({ summary: e.target.value }) }} /></Field>
      <div className="field-row">
        <Field label="Адрес (slug)" hint={SLUG_HINT}><input required pattern={SLUG_PATTERN} value={value.slug} onChange={e => { set({ slug: e.target.value }) }} /></Field>
        <Field label="Минут"><input type="number" required min={1} max={240} value={value.minutes || ''} onChange={e => { set({ minutes: Number(e.target.value) }) }} /></Field>
      </div>
    </>
  )
}

function ModuleDialog({ value, onClose, onSave }: { value: { slug: string; title: string }; onClose: () => void; onSave: (v: { slug: string; title: string }) => Promise<unknown> }) {
  const [v, setV] = useState(value)
  const { busy, error, act } = useAction()
  return (
    <form className="stack" onSubmit={e => { e.preventDefault(); void act(() => onSave(v)).then(ok => { if (ok) onClose() }) }}>
      <Field label="Название"><input required value={v.title} onChange={e => { setV({ ...v, title: e.target.value }) }} /></Field>
      <Field label="Адрес (slug)" hint={SLUG_HINT}><input required pattern={SLUG_PATTERN} value={v.slug} onChange={e => { setV({ ...v, slug: e.target.value }) }} /></Field>
      <ActionError error={error} />
      <button className="button" disabled={busy}>Сохранить</button>
    </form>
  )
}

function NewLesson({ module, onClose }: { module: AdminModule; onClose: () => void }) {
  const [v, setV] = useState<LessonInput>({ slug: '', title: '', summary: '', minutes: 6 })
  const { busy, error, act } = useAction()
  const navigate = useNavigate()
  return (
    <form className="stack" onSubmit={e => {
      e.preventDefault()
      void act(async () => { const l = await adminApi.createLesson(module.id, v); changed(); onClose(); await navigate(`/admin/lessons/${l.id}`) })
    }}>
      <LessonFields value={v} onChange={setV} />
      <ActionError error={error} />
      <button className="button" disabled={busy}>Создать урок</button>
    </form>
  )
}

function ModuleSection({ course, module, index }: { course: AdminCourseDetail; module: AdminModule; index: number }) {
  const [dialog, setDialog] = useState<'edit' | 'lesson' | null>(null)
  const { busy, error, act } = useAction()
  const ids = module.lessons.map(l => l.id)
  const close = () => { setDialog(null) }
  return (
    <li className="admin-module">
      <details>
        <summary><strong>{index + 1}. {module.title}</strong> <span className="muted">{plural(module.lessons.length, 'урок', 'урока', 'уроков')}</span></summary>
        <div className="admin-tools">
          <button type="button" className="link-button" onClick={() => { setDialog('lesson') }}>Добавить урок</button>
          <button type="button" className="link-button" onClick={() => { setDialog('edit') }}>Переименовать</button>
          <ConfirmButton label="Удалить модуль" title="Удалить модуль?" confirm="Удалить модуль" onConfirm={async () => { await adminApi.deleteModule(module.id); changed() }}>
            <p>Модуль «{module.title}» и все его уроки ({module.lessons.length}) удалятся. Вернуть их нельзя.</p>
          </ConfirmButton>
        </div>
        <ActionError error={error} />
        <ul className="admin-list">
          {module.lessons.map((l, i) => (
            <li key={l.id}>
              <OrderButtons ids={ids} index={i} name={l.title} disabled={busy} onOrder={next => void act(async () => { await adminApi.orderLessons(module.id, next); changed() })} />
              <div><Link to={`/admin/lessons/${l.id}`}>{l.title}</Link><p className="muted">{l.slug} · {l.minutes} мин · {plural(l.stepCount, 'шаг', 'шага', 'шагов')}</p></div>
              <ConfirmButton label="Удалить" title="Удалить урок?" confirm="Удалить урок" onConfirm={async () => { await adminApi.deleteLesson(l.id); changed() }}>
                <p>Урок «{l.title}» удалится вместе с шагами. Вернуть его нельзя.</p>
              </ConfirmButton>
            </li>
          ))}
        </ul>
      </details>
      <OrderButtons ids={course.modules.map(m => m.id)} index={index} name={module.title} disabled={busy} onOrder={next => void act(async () => { await adminApi.orderModules(course.id, next); changed() })} />
      <Dialog open={dialog === 'edit'} onClose={close} title="Модуль">
        <ModuleDialog value={{ slug: module.slug, title: module.title }} onClose={close} onSave={async v => { await adminApi.updateModule(module.id, v); changed() }} />
      </Dialog>
      <Dialog open={dialog === 'lesson'} onClose={close} title="Новый урок"><NewLesson module={module} onClose={close} /></Dialog>
    </li>
  )
}

const inputOf = ({ slug, title, description, language, level }: CourseInput): CourseInput => ({ slug, title, description, language, level })

function CourseForm({ course }: { course: AdminCourseDetail }) {
  const [v, setV] = useState(() => inputOf(course))
  const { busy, error, act } = useAction()
  const dirty = JSON.stringify(v) !== JSON.stringify(inputOf(course))
  useUnsaved(dirty)
  return (
    <form className="stack" onSubmit={e => { e.preventDefault(); void act(async () => { await adminApi.updateCourse(course.id, v); changed() }) }}>
      <CourseFields value={v} onChange={setV} />
      {v.slug !== course.slug && <p className="notice">Со сменой адреса прогресс учеников в этом курсе перестанет быть виден.</p>}
      <ActionError error={error} />
      <p><button className="button" disabled={busy || !dirty}>{busy ? 'Сохраняем…' : dirty ? 'Сохранить' : 'Сохранено'}</button></p>
    </form>
  )
}

export default function CourseEditor() {
  const id = useParams().id!
  const { data: course, error, reload } = useResource(`admin:course:${id}`, () => adminApi.course(id))
  const [adding, setAdding] = useState(false)
  const publish = useAction()
  const navigate = useNavigate()
  if (!course) return error ? <LoadError error={error} retry={reload} notFound="Такого курса нет" /> : <Loading />
  return (
    <>
      <p><Link to="/admin/courses">Все курсы</Link></p>
      <div className="title-row"><h1>{course.title}</h1>
        <div className="actions">
          <span className="muted">{course.published ? 'Опубликован' : 'Черновик'}</span>
          <button type="button" className="button quiet" disabled={publish.busy} onClick={() => void publish.act(async () => { await adminApi.updateCourse(course.id, { published: !course.published }); changed() })}>
            {course.published ? 'Снять с публикации' : 'Опубликовать'}
          </button>
          {course.published && <Link to={`/courses/${course.slug}`}>Открыть</Link>}
        </div></div>
      <ActionError error={publish.error} />
      {!course.edited && <p className="notice">Курс загружен из файлов репозитория. После первой правки здесь он перестанет обновляться из файлов.</p>}
      <div className="title-row"><h2>Модули</h2><button type="button" className="button quiet" onClick={() => { setAdding(true) }}>Добавить модуль</button></div>
      {!course.modules.length && <p>Модулей пока нет.</p>}
      <ol className="admin-modules">{course.modules.map((m, i) => <ModuleSection key={m.id} course={course} module={m} index={i} />)}</ol>
      <h2>О курсе</h2>
      <CourseForm key={JSON.stringify(inputOf(course))} course={course} />
      <h2>Удаление</h2>
      <ConfirmButton label="Удалить курс" title="Удалить курс?" confirm="Удалить курс" onConfirm={async () => { await adminApi.deleteCourse(course.id); await navigate('/admin/courses'); changed() }}>
        <p>Курс «{course.title}» удалится со всеми модулями и уроками. Вернуть его нельзя. Чтобы просто скрыть курс, снимите его с публикации.</p>
      </ConfirmButton>
      <Dialog open={adding} onClose={() => { setAdding(false) }} title="Новый модуль">
        <ModuleDialog value={{ slug: '', title: '' }} onClose={() => { setAdding(false) }} onSave={async v => { await adminApi.createModule(course.id, v); changed() }} />
      </Dialog>
    </>
  )
}
