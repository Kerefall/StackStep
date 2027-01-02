import { useSyncExternalStore } from 'react'
import { api } from '../api'
import { ApiError } from '../api/client'
import type { Id, ProgressItem } from '../api/types'

export const MAX_CODE_BYTES = 64 * 1024
const MERGE_ITEMS = 2000
/** Vercel не принимает тела больше 4,5 МБ. */
const MERGE_BYTES = 3_000_000

export function mergeChunks(items: ProgressItem[]): ProgressItem[][] {
  const out: ProgressItem[][] = []
  let size = Infinity
  for (const i of items) {
    const n = new TextEncoder().encode(JSON.stringify(i)).length + 1
    if (size + n > MERGE_BYTES || out.at(-1)!.length >= MERGE_ITEMS) { out.push([]); size = 0 }
    out.at(-1)!.push(i)
    size += n
  }
  return out
}

const GUEST_KEY = 'stackstep:guest'
const outboxKey = (user: Id) => `stackstep:outbox:${user}`

type Ref = Pick<ProgressItem, 'course' | 'lesson' | 'step'>
export const keyOf = (r: Ref) => `${r.course}/${r.lesson}/${r.step}`

const time = (i: ProgressItem) => Date.parse(i.updatedAt) || 0
export const fitsServer = (code: string) => new TextEncoder().encode(code).length <= MAX_CODE_BYTES

/** completed = OR, более новый код побеждает: то же правило, что на сервере. */
export function mergeItem(a: ProgressItem | undefined, b: ProgressItem): ProgressItem {
  if (!a) return b
  const newer = time(b) >= time(a) ? b : a
  const older = newer === b ? a : b
  return { ...newer, completed: a.completed || b.completed, code: newer.code ?? older.code }
}

export interface ProgressApi {
  list: () => Promise<ProgressItem[]>
  put: (r: Ref, patch: { completed?: true; code?: string }, keepalive?: boolean) => Promise<ProgressItem>
  merge: (items: ProgressItem[]) => Promise<ProgressItem[]>
}
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface ProgressState { ready: boolean; items: ReadonlyMap<string, ProgressItem>; unsynced: boolean }

/**
 * Гость: всё хранится в localStorage.
 * Пользователь: источник истины сервер, в localStorage лежит только очередь неотправленного под его id.
 */
export class ProgressStore {
  private owner: Id | null = null
  private items = new Map<string, ProgressItem>()
  private outbox = new Map<string, ProgressItem>()
  private state: ProgressState = { ready: false, items: this.items, unsynced: false }
  private listeners = new Set<() => void>()
  private timer: ReturnType<typeof setTimeout> | undefined
  private flushing: { epoch: number; done: Promise<void> } | null = null
  private failures = 0
  /** Меняется при смене владельца: ответы на старые запросы игнорируются. */
  private epoch = 0
  onUnauthorized: () => void = () => undefined

  constructor(private remote: ProgressApi, private storage: Store, private now = () => new Date().toISOString()) {}

  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => { this.listeners.delete(fn) } }
  getState = () => this.state

  private emit(ready = true) {
    this.state = { ready, items: new Map(this.items), unsynced: this.outbox.size > 0 && this.failures > 0 }
    this.listeners.forEach(fn => { fn() })
  }
  private read(key: string): Map<string, ProgressItem> {
    try {
      const list = JSON.parse(this.storage.getItem(key) ?? '[]') as ProgressItem[]
      return new Map(list.filter(i => i.course && i.lesson && i.step).map(i => [keyOf(i), i]))
    } catch { return new Map() }
  }
  private write(key: string, items: Map<string, ProgressItem>) {
    try {
      if (items.size) this.storage.setItem(key, JSON.stringify([...items.values()]))
      else this.storage.removeItem(key)
    } catch { /* хранилище переполнено или запрещено */ }
  }
  private reset(owner: Id | null) {
    clearTimeout(this.timer)
    this.epoch++
    this.owner = owner
    this.items = new Map()
    this.outbox = new Map()
    this.failures = 0
  }

  /** Аккаунт удалён: его прогресс не должен достаться гостю или уехать в следующий аккаунт. */
  discard(user: Id) {
    this.storage.removeItem(outboxKey(user))
    this.storage.removeItem(GUEST_KEY)
    this.openGuest()
  }

  openGuest() {
    this.reset(null)
    this.items = this.read(GUEST_KEY)
    this.emit()
  }

  async openUser(user: Id): Promise<void> {
    this.reset(user)
    this.emit(false)
    const epoch = this.epoch
    const guest = [...this.read(GUEST_KEY).values()].map(i => i.code && !fitsServer(i.code) ? { ...i, code: null } : i)
    let loaded: ProgressItem[] = []
    try {
      if (guest.length) {
        for (const part of mergeChunks(guest)) loaded = await this.remote.merge(part)
        if (epoch === this.epoch) this.storage.removeItem(GUEST_KEY)
      } else loaded = await this.remote.list()
    } catch (e) {
      if (epoch !== this.epoch) return
      if (e instanceof ApiError && e.status === 401) { this.onUnauthorized(); return }
      // Гостевой прогресс остаётся на месте и сольётся при следующем входе.
      loaded = guest.length ? await this.remote.list().catch(() => []) : []
      this.failures++
    }
    if (epoch !== this.epoch) return
    this.items = new Map(loaded.map(i => [keyOf(i), i]))
    this.outbox = this.read(outboxKey(user))
    for (const [k, i] of this.outbox) this.items.set(k, mergeItem(this.items.get(k), i))
    this.emit()
    if (this.outbox.size) this.schedule(0)
  }

  update(ref: Ref, patch: { completed?: true; code?: string }) {
    if (!this.state.ready) return
    const key = keyOf(ref)
    const old = this.items.get(key)
    if (patch.code === undefined && old?.completed) return
    const next: ProgressItem = {
      course: ref.course, lesson: ref.lesson, step: ref.step,
      completed: patch.completed ?? old?.completed ?? false, code: patch.code ?? old?.code ?? null, updatedAt: this.now(),
    }
    this.items.set(key, next)
    if (this.owner === null) this.write(GUEST_KEY, this.items)
    else {
      const queued = this.outbox.get(key)
      this.outbox.set(key, { ...next, completed: !!patch.completed || !!queued?.completed, code: patch.code ?? queued?.code ?? null })
      this.write(outboxKey(this.owner), this.outbox)
      this.schedule(patch.completed ? 0 : 1200)
    }
    this.emit()
  }

  private schedule(ms: number) {
    clearTimeout(this.timer)
    this.timer = setTimeout(() => { void this.flush() }, ms)
  }

  flush(keepalive = false): Promise<void> {
    clearTimeout(this.timer)
    if (this.flushing?.epoch === this.epoch) return this.flushing.done
    const current = { epoch: this.epoch, done: this.send(keepalive).finally(() => { if (this.flushing === current) this.flushing = null }) }
    this.flushing = current
    return current.done
  }

  private async send(keepalive: boolean) {
    const { epoch, owner } = this
    if (owner === null) return
    while (this.outbox.size && epoch === this.epoch) {
      const [key, item] = this.outbox.entries().next().value!
      const patch: { completed?: true; code?: string } = {}
      if (item.completed) patch.completed = true
      if (item.code !== null && fitsServer(item.code)) patch.code = item.code
      try {
        if (patch.completed || patch.code !== undefined) await this.remote.put(item, patch, keepalive)
      } catch (e) {
        if (epoch !== this.epoch) return
        const status = e instanceof ApiError ? e.status : 0
        if (status === 401) { this.onUnauthorized(); return }
        if (status === 0 || status === 429 || status >= 500) {
          this.failures++
          this.emit()
          this.schedule(Math.min(4000 * 2 ** this.failures, 60_000))
          return
        }
        // Остальные 4xx повторять бессмысленно.
      }
      if (epoch !== this.epoch) return
      this.failures = 0
      if (this.outbox.get(key) === item) this.outbox.delete(key)
      this.write(outboxKey(owner), this.outbox)
      if (this.state.unsynced) this.emit()
    }
  }

  /** Перед выходом: отправить остаток, но не держать пользователя дольше нескольких секунд. */
  async settle(ms = 4000): Promise<void> {
    if (this.owner === null || !this.outbox.size) return
    await Promise.race([this.flush().then(() => this.flush()), new Promise(r => setTimeout(r, ms))])
  }

  /** Гостевой прогресс изменился в другой вкладке. */
  onStorage(key: string | null) { if (this.owner === null && key === GUEST_KEY && this.state.ready) { this.items = this.read(GUEST_KEY); this.emit() } }
}

const memory = new Map<string, string>()
const safeStorage: Store = {
  getItem: k => { try { return localStorage.getItem(k) } catch { return memory.get(k) ?? null } },
  setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { memory.set(k, v) } },
  removeItem: k => { try { localStorage.removeItem(k) } catch { memory.delete(k) } },
}

export const progress = new ProgressStore(api.progress, safeStorage)
export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.getState)
