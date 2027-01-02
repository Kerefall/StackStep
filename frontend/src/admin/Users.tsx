import { useState, type FormEvent } from 'react'
import { adminApi } from '../api'
import type { AdminUser } from '../api/types'
import { useResource } from '../lib/resource'
import { date, dateTime } from '../lib/text'
import { Dialog, LoadError, Loading } from '../ui/common'
import { ActionError, useAction } from './shared'

const PAGE = 50

function ResetLink({ user }: { user: AdminUser }) {
  const [link, setLink] = useState<{ url: string; expiresAt: string } | null>(null)
  const [copied, setCopied] = useState(false)
  const { busy, error, act } = useAction()
  const create = () => act(async () => {
    const r = await adminApi.resetLink(user.id)
    setCopied(false)
    setLink({ url: location.origin + r.path, expiresAt: r.expiresAt })
  })
  return (
    <>
      <button type="button" className="link-button" disabled={busy} onClick={() => void create()} aria-label={`Ссылка для нового пароля: ${user.email}`}>Ссылка для пароля</button>
      <ActionError error={error} />
      <Dialog open={!!link} onClose={() => { setLink(null) }} title="Ссылка для нового пароля">
        {link && (
          <div className="stack">
            <p>Передайте её только владельцу {user.email}. Ссылка сработает один раз, до {dateTime(link.expiresAt)}. Больше её увидеть нельзя.</p>
            <input readOnly value={link.url} aria-label="Ссылка" onFocus={e => { e.target.select() }} />
            <p className="actions"><button type="button" className="button" onClick={() => void navigator.clipboard.writeText(link.url).then(() => { setCopied(true) })}>{copied ? 'Скопировано' : 'Скопировать'}</button></p>
          </div>
        )}
      </Dialog>
    </>
  )
}

export default function Users() {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(0)
  const { data, error, reload } = useResource(`admin:users:${query}:${page}`, () => adminApi.users(query, PAGE, page * PAGE))
  const search = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setQuery(String(new FormData(e.currentTarget).get('q')).trim())
    setPage(0)
  }
  return (
    <>
      <h1>Пользователи</h1>
      <form className="inline-form" onSubmit={search} role="search">
        <input type="search" name="q" placeholder="Имя или email" aria-label="Имя или email" />
        <button className="button quiet">Найти</button>
      </form>
      {!data ? (error ? <LoadError error={error} retry={reload} /> : <Loading />) : !data.users.length ? <p>Никого не нашлось.</p> : (
        <>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Пользователи">
            <table>
              <thead><tr><th>Имя</th><th>Email</th><th>Роль</th><th>Регистрация</th><th>Шагов</th><th>Действия</th></tr></thead>
              <tbody>{data.users.map(u => (
                <tr key={u.id}><td>{u.name}</td><td>{u.email}</td><td>{u.role === 'admin' ? 'админ' : 'ученик'}</td><td>{date(u.createdAt)}</td><td data-number>{u.completedSteps}</td><td><ResetLink user={u} /></td></tr>
              ))}</tbody>
            </table>
          </div>
          <p className="actions">
            <button type="button" className="button small quiet" disabled={!page} onClick={() => { setPage(page - 1) }}>Назад</button>
            <span className="muted">{page * PAGE + 1}–{page * PAGE + data.users.length} из {data.total}</span>
            <button type="button" className="button small quiet" disabled={(page + 1) * PAGE >= data.total} onClick={() => { setPage(page + 1) }}>Дальше</button>
          </p>
        </>
      )}
    </>
  )
}
