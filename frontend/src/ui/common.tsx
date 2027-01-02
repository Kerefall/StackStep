import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ApiError, errorMessage } from '../api/client'
import type { Count } from '../lib/learning'
import { useWaking } from './Layout'

export function Loading({ what = 'Загружаем…' }: { what?: string }) {
  const waking = useWaking()
  return <p className="page loading" role="status">{waking ? 'Сервер просыпается, подождите немного…' : what}</p>
}

export function LoadError({ error, retry, notFound }: { error: unknown; retry: () => void; notFound?: string }) {
  const missing = error instanceof ApiError && error.status === 404
  return (
    <div className="page narrow" role="alert">
      {missing && <meta name="robots" content="noindex" />}
      <h1>{missing ? notFound ?? 'Такой страницы нет' : 'Не удалось загрузить'}</h1>
      <p>{missing ? 'Возможно, материал переименовали или сняли с публикации.' : errorMessage(error)}</p>
      <p className="actions">
        {!missing && <button type="button" className="button" onClick={retry}>Повторить</button>}
        <Link to="/" className="button quiet">Ко всем курсам</Link>
      </p>
    </div>
  )
}

export function Bar({ count, label }: { count: Count; label: string }) {
  const value = count.total ? count.done / count.total : 0
  return (
    <span className="bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={count.total} aria-valuenow={count.done}>
      <span style={{ transform: `scaleX(${value})` }} data-full={value >= 1 || undefined} />
    </span>
  )
}

export function Dialog({ open, onClose, title, children, className }: { open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open])
  return (
    <dialog ref={ref} className={className} aria-label={title} onClose={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      {open && (
        <div className="dialog-body">
          <header><h2>{title}</h2><button type="button" className="icon-button" aria-label="Закрыть" onClick={onClose}>
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.800" /></svg>
          </button></header>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  )
}
