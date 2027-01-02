import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { returnPath } from '../lib/returnPath'
import { session, useSession } from '../state/session'
import { Field } from '../ui/common'
import { AuthForm, FormError, passwordError } from './auth'

export default function RegisterPage() {
  const { user } = useSession()
  const navigate = useNavigate()
  const location = useLocation()
  const from = returnPath(location.search, location.state)
  if (user) return <Navigate to={from} replace />
  return (
    <AuthForm title="Регистрация" submit="Создать аккаунт" busyText="Создаём…" footer={<p>Уже есть аккаунт? <Link to="/login" state={{ from }}>Войдите</Link>.</p>}
      onSubmit={async f => {
        const password = String(f.get('password'))
        const problem = passwordError(password)
        if (problem) throw new FormError(problem)
        await session.register(String(f.get('email')).trim(), String(f.get('name')).trim(), password)
        await navigate(from, { replace: true })
      }}>
      <p>Аккаунт нужен, чтобы продолжать с другого устройства. Всё, что вы уже прошли в этом браузере, перенесётся в него.</p>
      <Field label="Имя"><input name="name" autoComplete="name" maxLength={100} required /></Field>
      <Field label="Email"><input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Пароль" hint="Не меньше 8 символов"><input name="password" type="password" autoComplete="new-password" required /></Field>
      <p className="muted">Что сайт хранит и как это удалить: <Link to="/privacy">Личные данные</Link>.</p>
    </AuthForm>
  )
}
