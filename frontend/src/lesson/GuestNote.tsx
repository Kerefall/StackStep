import { useState } from 'react'
import { Link } from 'react-router'
import { useSession } from '../state/session'

const KEY = 'stackstep:guest-note'
/** На случай, когда хранилище недоступно: закрытая плашка не вернётся до перезагрузки. */
let closed = false

const wasClosed = () => { try { return closed || !!localStorage.getItem(KEY) } catch { return closed } }

/** Предложение завести аккаунт. Гость видит его после урока, пока не закроет. */
export function GuestNote({ from }: { from: string }) {
  const { user } = useSession()
  const [hidden, setHidden] = useState(wasClosed)
  if (user !== null || hidden) return null
  const close = () => {
    closed = true
    try { localStorage.setItem(KEY, '1') } catch { /* нет хранилища */ }
    setHidden(true)
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  return (
    <aside className="guest-reminder" aria-label="Сохранение прогресса">
      <p>Прогресс пока хранится только в этом браузере. С аккаунтом он не потеряется и будет доступен на других устройствах.</p>
      <p className="actions">
        <Link className="button small quiet" to="/register" state={{ from }}>Создать аккаунт</Link>
        <button type="button" className="link-button" onClick={close}>Не сейчас</button>
      </p>
    </aside>
  )
}
