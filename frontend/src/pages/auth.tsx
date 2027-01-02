import { useState, type FormEvent, type ReactNode } from 'react'
import { errorMessage } from '../api/client'

export const passwordError = (p: string): string => {
  const bytes = new TextEncoder().encode(p).length
  return bytes < 8 ? 'Нужно не меньше 8 символов.' : bytes > 72 ? 'Слишком длинный пароль: помещается до 72 латинских или 36 русских символов.' : ''
}

/** Форма с одной отправкой за раз и общей строкой ошибки. */
export function AuthForm({ title, submit, busyText, onSubmit, children, footer }: {
  title: string; submit: string; busyText: string; onSubmit: (data: FormData) => Promise<void>; children: ReactNode; footer?: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const handle = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true); setError('')
    try { await onSubmit(new FormData(e.currentTarget)) }
    catch (x) { setError(x instanceof FormError ? x.message : errorMessage(x)) }
    finally { setBusy(false) }
  }
  return (
    <div className="page narrow">
      <title>{`${title} — StackStep`}</title>
      <h1>{title}</h1>
      <form className="stack" onSubmit={e => void handle(e)}>
        {children}
        <p role="alert" className="form-error">{error}</p>
        <button className="button large" disabled={busy}>{busy ? busyText : submit}</button>
      </form>
      {footer}
    </div>
  )
}

export class FormError extends Error {}
