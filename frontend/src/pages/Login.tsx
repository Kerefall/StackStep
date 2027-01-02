import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { returnPath } from '../lib/returnPath'
import { session, useSession } from '../state/session'
import { Field } from '../ui/common'
import { AuthForm } from './auth'

export default function LoginPage() {
  const { user } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = returnPath(location.search, location.state)
  if (user) return <Navigate to={from} replace />
  return (
    <AuthForm title="Вход" submit="Войти" busyText="Входим…" footer={<>
      <p>Нет аккаунта? <Link to="/register" state={{ from }}>Зарегистрируйтесь</Link>. Прогресс из этого браузера сохранится.</p>
      <p className="muted">Забыли пароль? Писем мы не отправляем, ссылку для нового пароля выдаёт администратор.</p>
    </>} onSubmit={async f => {
      await session.login(String(f.get('email')).trim(), String(f.get('password')))
      await navigate(from, { replace: true })
    }}>
      <Field label="Email"><input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Пароль"><input name="password" type="password" autoComplete="current-password" required /></Field>
    </AuthForm>
  )
}
