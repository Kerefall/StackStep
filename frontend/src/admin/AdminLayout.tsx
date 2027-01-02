import { Link, NavLink, Outlet } from 'react-router'
import './admin.css'
import { useSession } from '../state/session'
import { Loading } from '../ui/common'
import { UnsavedGuard } from './shared'

export default function AdminLayout() {
  const { user } = useSession()
  if (user === undefined) return <Loading />
  if (user?.role !== 'admin') {
    return (
      <div className="page narrow">
        <title>Админка — StackStep</title>
        <h1>{user ? 'Нет доступа' : 'Нужно войти'}</h1>
        <p>{user ? 'Этот раздел открыт только администраторам.' : 'Войдите с аккаунтом администратора.'}</p>
        <p className="actions">{user ? <Link className="button" to="/">На главную</Link> : <Link className="button" to="/login" state={{ from: '/admin' }}>Войти</Link>}</p>
      </div>
    )
  }
  return (
    <div className="page admin">
      <title>Админка — StackStep</title>
      <nav className="tabs" aria-label="Админка">
        <NavLink to="/admin" end>Обзор</NavLink>
        <NavLink to="/admin/users">Пользователи</NavLink>
        <NavLink to="/admin/courses">Курсы</NavLink>
      </nav>
      <Outlet />
      <UnsavedGuard />
    </div>
  )
}
