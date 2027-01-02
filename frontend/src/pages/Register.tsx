import { Link, Navigate, useNavigate } from 'react-router'
import { session, useSession } from '../state/session'
import { Field } from '../ui/common'
import { AuthForm, FormError, passwordError } from './auth'

export default function RegisterPage() {
  const { user } = useSession()
  const navigate = useNavigate()
  if (user) return <Navigate to="/" replace />
  return (
    <AuthForm title="Регистрация" submit="Создать аккаунт" busyText="Создаём…" footer={<p>Уже есть аккаунт? <Link to="/login">Войдите</Link>.</p>}
      onSubmit={async f => {
        const password = String(f.get('password'))
        const problem = passwordError(password)
        if (problem) throw new FormError(problem)
        await session.register(String(f.get('email')).trim(), String(f.get('name')).trim(), password)
        await navigate('/', { replace: true })
      }}>
      <p>Аккаунт нужен, чтобы продолжать с другого устройства. Всё, что вы уже прошли в этом браузере, перенесётся в него.</p>
      <Field label="Имя"><input name="name" autoComplete="name" maxLength={100} required /></Field>
      <Field label="Email"><input name="email" type="email" autoComplete="email" required /></Field>
      <Field label="Пароль" hint="Не меньше 8 символов"><input name="password" type="password" autoComplete="new-password" required /></Field>
    </AuthForm>
  )
}
