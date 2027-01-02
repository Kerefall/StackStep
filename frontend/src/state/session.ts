import { useSyncExternalStore } from 'react'
import { api } from '../api'
import type { User } from '../api/types'
import { forget } from '../lib/resource'
import { progress } from './progress'

/** undefined: ещё не знаем. */
type Session = { user: User | null | undefined }

const AUTH_KEY = 'stackstep:auth'
let state: Session = { user: undefined }
const listeners = new Set<() => void>()
const set = (user: User | null) => { state = { user }; listeners.forEach(fn => { fn() }) }

const announce = () => { try { localStorage.setItem(AUTH_KEY, `${Date.now()}:${Math.random()}`) } catch { /* нет хранилища */ } }

async function enter(user: User | null) {
  forget('admin')
  if (!user) { progress.openGuest(); set(null); return }
  const loading = progress.openUser(user.id)
  set(user)
  await loading
}

async function refresh() {
  await enter(await api.me().catch(() => null))
}

export const session = {
  get: () => state,
  subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } },
  start() {
    progress.onUnauthorized = () => { void enter(null) }
    void refresh()
    addEventListener('storage', e => {
      // В другой вкладке сменился пользователь: нельзя отправить его cookie с чужим прогрессом.
      if (e.key === AUTH_KEY) void refresh()
      else progress.onStorage(e.key)
    })
    document.addEventListener('visibilitychange', () => { if (document.hidden) void progress.flush(true) })
  },
  async login(email: string, password: string) { await enter(await api.login({ email, password })); announce() },
  async register(email: string, name: string, password: string) { await enter(await api.register({ email, name, password })); announce() },
  async deleteAccount(password: string) {
    const user = state.user
    if (!user) return
    await api.deleteAccount(password)
    progress.discard(user.id)
    forget('admin')
    set(null)
    announce()
  },
  async logout() {
    await progress.settle()
    await api.logout()
    await enter(null)
    announce()
  },
}

export const useSession = () => useSyncExternalStore(session.subscribe, session.get)
