import { useState } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import { errorMessage } from '../api/client'
import { courseSteps, coursesToday, lastActivity, lessonDone, lessonsToday, nextStep, percent } from '../lib/learning'
import { useResource, useResources } from '../lib/resource'
import { dateTime, plural } from '../lib/text'
import { useProgress } from '../state/progress'
import { session, useSession } from '../state/session'
import { Bar, LoadError, Loading } from '../ui/common'

function Logout() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const logout = async () => {
    setBusy(true); setError('')
    try { await session.logout() } catch (e) { setError(errorMessage(e)); setBusy(false) }
  }
  return (
    <>
      <button type="button" className="button small quiet" onClick={() => void logout()} disabled={busy}>{busy ? 'Сохраняем прогресс и выходим…' : 'Выйти из аккаунта'}</button>
      <p role="alert" className="form-error">{error}</p>
    </>
  )
}

export default function ProfilePage() {
  const { user } = useSession()
  const { items, ready, unsynced } = useProgress()
  const list = useResource('courses', api.courses)
  const started = (list.data ?? []).filter(c => lastActivity(items, c.slug))
  const courses = useResources(started.map(c => ({ key: `course:${c.slug}`, loader: () => api.course(c.slug) })))
  if (user === undefined || !ready) return <Loading />
  const today = coursesToday(items).length ? lessonsToday(items, courses) : 0
  return (
    <div className="page">
      <title>Мой прогресс — StackStep</title>
      <h1>{user ? user.name || 'Мой прогресс' : 'Мой прогресс'}</h1>
      {user
        ? <><p className="muted">{user.email}</p><Logout key={user.id} /></>
        : <p>Вы занимаетесь без аккаунта, прогресс хранится только в этом браузере. <Link to="/register">Зарегистрируйтесь</Link> или <Link to="/login">войдите</Link>, чтобы его не потерять.</p>}
      {unsynced && <p role="status" className="notice">Часть прогресса ещё не отправлена на сервер. Она сохранена в браузере, мы повторим отправку сами.</p>}
      {today > 0 && <p>Сегодня: {plural(today, 'урок пройден', 'урока пройдено', 'уроков пройдено')}.</p>}
      <h2>Начатые курсы</h2>
      {!list.data ? (list.error ? <LoadError error={list.error} retry={list.reload} /> : <Loading />)
        : !started.length ? <p>Пока ничего не начато. <Link to="/#courses">Выберите курс</Link>.</p>
          : courses.length < started.length ? <Loading /> : (
            <ul className="progress-list">
              {courses.map(c => {
                const steps = courseSteps(items, c)
                const lessons = c.modules.flatMap(m => m.lessons)
                const done = lessons.filter(l => lessonDone(items, c.slug, l)).length
                const next = nextStep(items, c)
                return (
                  <li key={c.slug} data-lang={c.language}>
                    <h3><Link to={`/courses/${c.slug}`}>{c.title}</Link></h3>
                    <Bar count={steps} label={`Прогресс курса «${c.title}»`} />
                    <p className="muted">{percent(steps)}% · уроков пройдено: {done} из {lessons.length} · {dateTime(lastActivity(items, c.slug)!.updatedAt)}</p>
                    {next ? <Link className="button small quiet" to={`/courses/${c.slug}/${next.lesson.slug}/${next.step}`}>Продолжить: {next.lesson.title}</Link> : <p>Курс пройден.</p>}
                  </li>
                )
              })}
            </ul>
          )}
    </div>
  )
}
