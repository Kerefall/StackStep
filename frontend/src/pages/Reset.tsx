import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../api'
import { Field } from '../ui/common'
import { AuthForm, FormError, passwordError } from './auth'

export default function ResetPage() {
  const [params] = useSearchParams()
  const [done, setDone] = useState(false)
  const token = params.get('token')
  if (!token || done) {
    return (
      <div className="page narrow">
        <title>Новый пароль — StackStep</title>
        <h1>{done ? 'Пароль изменён' : 'Ссылка неполная'}</h1>
        <p>{done ? 'Все прежние входы завершены. Войдите с новым паролем.' : 'Скопируйте ссылку от администратора целиком и откройте её ещё раз.'}</p>
        {done && <p className="actions"><Link to="/login" className="button">Войти</Link></p>}
      </div>
    )
  }
  return (
    <AuthForm title="Новый пароль" submit="Сохранить пароль" busyText="Сохраняем…" onSubmit={async f => {
      const password = String(f.get('password'))
      const problem = passwordError(password)
      if (problem) throw new FormError(problem)
      if (password !== f.get('repeat')) throw new FormError('Пароли не совпадают.')
      await api.reset({ token, password })
      setDone(true)
    }}>
      <Field label="Новый пароль" hint="Не меньше 8 символов"><input name="password" type="password" autoComplete="new-password" required /></Field>
      <Field label="Ещё раз"><input name="repeat" type="password" autoComplete="new-password" required /></Field>
    </AuthForm>
  )
}
