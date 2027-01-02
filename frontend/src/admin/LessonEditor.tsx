import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { adminApi, type LessonInput } from '../api'
import type { AdminLesson, Id, Step, StepType } from '../api/types'
import { useResource } from '../lib/resource'
import { STEP_NAMES } from '../lib/text'
import { Field, LoadError, Loading } from '../ui/common'
import { LessonFields } from './CourseEditor'
import { ActionError, changed, ConfirmButton, OrderButtons, useAction, useUnsaved } from './shared'
import { StepForm } from './StepForm'
import { newStep, stepProblems } from './steps'

interface Draft { uid: number; step: Step }
let uid = 0
const wrap = (steps: Step[]): Draft[] => steps.map(step => ({ uid: ++uid, step }))
const infoOf = (l: AdminLesson): LessonInput => ({ slug: l.slug, title: l.title, summary: l.summary, minutes: l.minutes })

function LessonInfo({ lesson }: { lesson: AdminLesson }) {
  const [v, setV] = useState(() => infoOf(lesson))
  const [moduleId, setModuleId] = useState<Id>(lesson.moduleId)
  const course = useResource(`admin:course:${lesson.courseId}`, () => adminApi.course(lesson.courseId))
  const { busy, error, act } = useAction()
  const moved = String(moduleId) !== String(lesson.moduleId)
  const dirty = moved || JSON.stringify(v) !== JSON.stringify(infoOf(lesson))
  useUnsaved(dirty)
  return (
    <form className="stack" onSubmit={e => { e.preventDefault(); void act(async () => { await adminApi.updateLesson(lesson.id, moved ? { ...v, moduleId } : v); changed() }) }}>
      <LessonFields value={v} onChange={setV} />
      {course.data && (
        <Field label="Модуль"><select value={String(moduleId)} onChange={e => { setModuleId(course.data!.modules.find(m => String(m.id) === e.target.value)!.id) }}>
          {course.data.modules.map(m => <option key={m.id} value={String(m.id)}>{m.title}</option>)}
        </select></Field>
      )}
      {v.slug !== lesson.slug && <p className="notice">Со сменой адреса прогресс учеников в этом уроке перестанет быть виден.</p>}
      <ActionError error={error} />
      <p><button className="button" disabled={busy || !dirty}>{busy ? 'Сохраняем…' : dirty ? 'Сохранить' : 'Сохранено'}</button></p>
    </form>
  )
}

function StepsEditor({ lesson }: { lesson: AdminLesson }) {
  const [saved, setSaved] = useState(() => JSON.stringify(lesson.steps))
  const [drafts, setDrafts] = useState(() => wrap(lesson.steps))
  const [open, setOpen] = useState<number | null>(null)
  const { busy, error, act } = useAction()
  const steps = drafts.map(d => d.step)
  const dirty = JSON.stringify(steps) !== saved
  useUnsaved(dirty)
  const broken = steps.some(s => stepProblems(s, steps).length)
  const add = (type: StepType) => {
    const d = { uid: ++uid, step: newStep(type, lesson.language, steps.map(s => s.key)) }
    setDrafts([...drafts, d])
    setOpen(d.uid)
  }
  const save = () => act(async () => { await adminApi.saveSteps(lesson.id, steps); setSaved(JSON.stringify(steps)); changed() })
  return (
    <section>
      <h2>Шаги</h2>
      {!drafts.length && <p>Шагов пока нет. Обычно урок начинается с короткой теории, за ней идёт вопрос или задача.</p>}
      <ol className="step-list">
        {drafts.map((d, i) => {
          const problems = stepProblems(d.step, steps)
          const name = d.step.title || 'Без заголовка'
          return (
            <li key={d.uid}>
              <div className="step-list-head">
                <OrderButtons ids={drafts.map(x => x.uid)} index={i} name={name} disabled={busy} onOrder={ids => { setDrafts(ids.map(id => drafts.find(x => x.uid === id)!)) }} />
                <button type="button" className="step-toggle" aria-expanded={open === d.uid} onClick={() => { setOpen(open === d.uid ? null : d.uid) }}>{STEP_NAMES[d.step.type]}: {name}</button>
                <ConfirmButton label="Удалить" title="Удалить шаг?" confirm="Удалить шаг" onConfirm={() => { setDrafts(drafts.filter(x => x !== d)); return Promise.resolve() }}>
                  <p>Шаг «{name}» исчезнет из урока, когда вы сохраните изменения.</p>
                </ConfirmButton>
              </div>
              {problems.length > 0 && <p className="field-error">Исправьте: {problems.join(', ')}.</p>}
              {open === d.uid && <StepForm step={d.step} onChange={step => { setDrafts(drafts.map(x => x === d ? { ...d, step } : x)) }} />}
            </li>
          )
        })}
      </ol>
      <p className="actions">Добавить:
        {(['theory', 'quiz', 'code'] as const).map(t => <button key={t} type="button" className="button small quiet" onClick={() => { add(t) }}>{STEP_NAMES[t]}</button>)}
      </p>
      <div className="save-bar">
        <button type="button" className="button" disabled={busy || !dirty || broken} onClick={() => void save()}>{busy ? 'Сохраняем…' : 'Сохранить шаги'}</button>
        <span className="muted" role="status">{broken ? 'Сначала исправьте отмеченные шаги.' : dirty ? 'Есть несохранённые изменения.' : 'Всё сохранено.'}</span>
        <ActionError error={error} />
      </div>
    </section>
  )
}

export default function LessonEditor() {
  const id = useParams().id!
  const { data: lesson, error, reload } = useResource(`admin:lesson:${id}`, () => adminApi.lesson(id))
  if (!lesson) return error ? <LoadError error={error} retry={reload} notFound="Такого урока нет" /> : <Loading />
  return (
    <>
      <p><Link to={`/admin/courses/${lesson.courseId}`}>К курсу</Link></p>
      <h1>{lesson.title}</h1>
      <StepsEditor key={id} lesson={lesson} />
      <h2>Об уроке</h2>
      <LessonInfo key={JSON.stringify([infoOf(lesson), lesson.moduleId])} lesson={lesson} />
    </>
  )
}
