import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { isRouteErrorResponse, Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigation, useRouteError } from 'react-router'
import { serverWaking } from '../api/client'
import { useSession } from '../state/session'
import { report } from '../api/report'
import '../styles/account.css'

function ThemeToggle() {
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  const toggle = () => {
    const next = !light
    if (next) document.documentElement.dataset.theme = 'light'
    else delete document.documentElement.dataset.theme
    try { localStorage.setItem('stackstep:theme', next ? 'light' : 'dark') } catch { /* нет хранилища */ }
    setLight(next)
  }
  return (
    <button type="button" className="icon-button" onClick={toggle} aria-label={light ? 'Включить тёмную тему' : 'Включить светлую тему'}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.800" /><path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor" /></svg>
    </button>
  )
}

function Account() {
  const { user } = useSession()
  if (user === undefined) return <span className="account-placeholder" />
  if (!user) return <><NavLink to="/login" className="nav-link">Войти</NavLink><Link to="/register" className="button small quiet register-link">Регистрация</Link></>
  return (
    <>
      {user.role === 'admin' && <NavLink to="/admin" className="nav-link">Админка</NavLink>}
      <NavLink to="/profile" className="nav-link user-name">{user.name || 'Профиль'}</NavLink>
    </>
  )
}

export const useWaking = () => useSyncExternalStore(serverWaking.subscribe, serverWaking.get)

export function Layout() {
  const { pathname } = useLocation()
  const navigation = useNavigation()
  const main = useRef<HTMLElement>(null)
  const first = useRef(true)
  const waking = useWaking()
  useEffect(() => {
    // После перехода программа чтения с экрана должна оказаться в начале новой страницы.
    if (first.current) first.current = false
    else main.current?.focus({ preventScroll: true })
  }, [pathname])
  return (
    <>
      <a className="skip" href="#main">К содержимому</a>
      <header className="site-header">
        <Link to="/" className="wordmark">StackStep</Link>
        <nav aria-label="Основная">
          <Link to="/#courses" className="nav-link courses-link">Курсы</Link>
          <Account />
          <ThemeToggle />
        </nav>
      </header>
      {navigation.state === 'loading' && <div className="route-progress" />}
      <main id="main" ref={main} tabIndex={-1}><Outlet /></main>
      <footer className="site-footer"><Link to="/privacy">Личные данные</Link></footer>
      <div role="status" className="waking">{waking && <p>Сервер просыпается. Обычно это занимает до минуты, страница продолжит сама.</p>}</div>
      <ScrollRestoration />
    </>
  )
}

export function RouteError() {
  const error = useRouteError()
  const missing = isRouteErrorResponse(error) && error.status === 404
  useEffect(() => { report(error) }, [error])
  return (
    <div className="page narrow">
      <title>Ошибка — StackStep</title>
      <h1>{missing ? 'Такой страницы нет' : 'Страница не открылась'}</h1>
      <p>{missing ? 'Проверьте адрес.' : 'Возможно, сайт обновился или пропало соединение. Ваш прогресс сохранён.'}</p>
      <p className="actions"><button type="button" className="button" onClick={() => { location.reload() }}>Обновить страницу</button><a href="/" className="button quiet">На главную</a></p>
    </div>
  )
}
