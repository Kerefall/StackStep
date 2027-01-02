import { useEffect, useState, type ReactNode } from 'react'
import { useBlocker } from 'react-router'
import { errorMessage } from '../api/client'
import type { Id } from '../api/types'
import { invalidate } from '../lib/resource'
import { Dialog } from '../ui/common'

/** После правок устаревают и админские, и публичные данные. */
export const changed = () => { for (const p of ['admin', 'courses', 'course:', 'lesson:']) invalidate(p) }

export const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
export const SLUG_HINT = 'Латиница, цифры и дефис: first-select'

/** Выполняет действие, показывает ошибку и не даёт нажать дважды. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const act = async (fn: () => Promise<unknown>): Promise<boolean> => {
    setBusy(true); setError('')
    try { await fn(); return true } catch (e) { setError(errorMessage(e)); return false } finally { setBusy(false) }
  }
  return { busy, error, act }
}

export const ActionError = ({ error }: { error: string }) => <p role="alert" className="form-error">{error}</p>

export function ConfirmButton({ label, title, children, confirm, onConfirm, disabled }: {
  label: string; title: string; children: ReactNode; confirm: string; onConfirm: () => Promise<unknown>; disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const { busy, error, act } = useAction()
  return (
    <>
      <button type="button" className="link-button danger" disabled={disabled} onClick={() => { setOpen(true) }}>{label}</button>
      <Dialog open={open} onClose={() => { setOpen(false) }} title={title}>
        <div className="stack">
          {children}
          <ActionError error={error} />
          <p className="actions">
            <button type="button" className="button danger" disabled={busy} onClick={() => void act(onConfirm).then(ok => { if (ok) setOpen(false) })}>{busy ? 'Удаляем…' : confirm}</button>
            <button type="button" className="button quiet" autoFocus onClick={() => { setOpen(false) }}>Отмена</button>
          </p>
        </div>
      </Dialog>
    </>
  )
}

export function OrderButtons({ ids, index, name, disabled, onOrder }: { ids: Id[]; index: number; name: string; disabled: boolean; onOrder: (ids: Id[]) => void }) {
  const move = (to: number) => {
    const next = [...ids]
    next.splice(to, 0, ...next.splice(index, 1))
    onOrder(next)
  }
  return (
    <span className="order">
      <button type="button" className="icon-button" aria-label={`Поднять: ${name}`} disabled={disabled || index === 0} onClick={() => { move(index - 1) }}>↑</button>
      <button type="button" className="icon-button" aria-label={`Опустить: ${name}`} disabled={disabled || index === ids.length - 1} onClick={() => { move(index + 1) }}>↓</button>
    </span>
  )
}

const unsaved = new Set<symbol>()

/** Отмечает форму с несохранёнными изменениями. Предупреждает UnsavedGuard, один на всю админку. */
export function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const id = Symbol('form')
    unsaved.add(id)
    return () => { unsaved.delete(id) }
  }, [dirty])
}

export function UnsavedGuard() {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => unsaved.size > 0 && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (unsaved.size) e.preventDefault() }
    addEventListener('beforeunload', warn)
    return () => { removeEventListener('beforeunload', warn) }
  }, [])
  const stay = () => { if (blocker.state === 'blocked') blocker.reset() }
  return (
    <Dialog open={blocker.state === 'blocked'} onClose={stay} title="Уйти без сохранения?">
      <p>Изменения на этой странице не сохранены и пропадут.</p>
      <p className="actions">
        <button type="button" className="button" autoFocus onClick={stay}>Остаться</button>
        <button type="button" className="button danger" onClick={() => { if (blocker.state === 'blocked') blocker.proceed() }}>Уйти</button>
      </p>
    </Dialog>
  )
}
