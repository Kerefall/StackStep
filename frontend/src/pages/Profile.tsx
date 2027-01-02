import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { api } from '../api'
import { errorMessage } from '../api/client'
import { courseSteps, coursesToday, lastActivity, lessonDone, lessonsToday, nextStep, percent } from '../lib/learning'
import { useResource, useResources } from '../lib/resource'
import { dateTime, plural } from '../lib/text'
import { progress, useProgress } from '../state/progress'
import { session, useSession } from '../state/session'
import { Bar, Field, LoadError, Loading } from '../ui/common'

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

function ExportData() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const download = async () => {
    setBusy(true); setError('')
    try {
      await progress.settle()
      const url = URL.createObjectURL(new Blob([JSON.stringify(await api.exportData(), null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'stackstep-data.json'
      a.click()
      setTimeout(() => { URL.revokeObjectURL(url) }, 60_000)
    } catch (e) { setError(errorMessage(e)) }
    setBusy(false)
  }
  return (
    <section className="account-section" aria-labelledby="data-title">
      <h2 id="data-title">Ваши данные</h2>
      <p>Файл JSON с email, именем, датой регистрации и всем прогрессом, включая сохранённый код. <Link to="/privacy">Что ещё мы храним</Link>.</p>
      <button type="button" className="button small quiet" onClick={() => void download()} disabled={busy}>{busy ? 'Готовим файл…' : 'Скачать мои данные'}</button>
      <p role="alert" className="form-error">{error}</p>
    </section>
  )
}

function DeleteAccount({ email, onDeleted }: { email: string; onDeleted: () => void }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const remove = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password'))
    setBusy(true); setError('')
    try { await session.deleteAccount(password); onDeleted() }
    catch (x) { setError(errorMessage(x)); setBusy(false) }
  }
  return (
    <section className="account-section danger-zone" aria-labelledby="delete-title">
      <h2 id="delete-title">Удаление аккаунта</h2>
      <p>Будут удалены аккаунт, прогресс и сохранённый код. Отменить это нельзя. Если код нужен, сначала скачайте данные.</p>
      <form className="stack" onSubmit={e => void remove(e)}>
        <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
        <Field label="Ваш пароль"><input name="password" type="password" autoComplete="current-password" required /></Field>
        <label className="confirm"><input type="checkbox" required /><span>Понимаю, что восстановить аккаунт и прогресс будет нельзя</span></label>
        <p role="alert" className="form-error">{error}</p>
        <button className="button danger" disabled={busy}>{busy ? 'Удаляем…' : 'Удалить аккаунт навсегда'}</button>
      </form>
    </section>
  )
}

export default function ProfilePage() {
  const { user } = useSession()
  const [deleted, setDeleted] = useState(false)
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
      {deleted && !user && <p role="status" className="notice">Аккаунт удалён вместе с прогрессом и сохранённым кодом.</p>}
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
      {user && <div key={user.id}><ExportData /><DeleteAccount email={user.email} onDeleted={() => { setDeleted(true); scrollTo(0, 0) }} /></div>}
    </div>
  )
}
