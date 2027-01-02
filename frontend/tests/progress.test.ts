import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../src/api/client'
import type { ProgressItem } from '../src/api/types'
import { mergeChunks, keyOf, mergeItem, ProgressStore, type ProgressApi } from '../src/state/progress'

const item = (step: string, more: Partial<ProgressItem> = {}): ProgressItem =>
  ({ course: 'go', lesson: 'l', step, completed: false, code: null, updatedAt: '2027-01-01T10:00:00Z', ...more })
const ref = (step: string) => ({ course: 'go', lesson: 'l', step })
const settle = () => new Promise(r => setTimeout(r, 30))

class Memory {
  data = new Map<string, string>()
  getItem = (k: string) => this.data.get(k) ?? null
  setItem = (k: string, v: string) => { this.data.set(k, v) }
  removeItem = (k: string) => { this.data.delete(k) }
}

/** Сервер с отдельным прогрессом каждого пользователя. */
class Server implements ProgressApi {
  users: Record<string, Map<string, ProgressItem>> = { a: new Map(), b: new Map() }
  current = 'a'
  down = false
  list = vi.fn(async () => { this.check(); return [...this.users[this.current]!.values()] })
  put = vi.fn(async (r: { course: string; lesson: string; step: string }, patch: { completed?: true; code?: string }) => {
    this.check()
    const db = this.users[this.current]!
    const next = mergeItem(db.get(keyOf(r)), { ...item(r.step), ...r, completed: !!patch.completed, code: patch.code ?? null, updatedAt: '2027-01-02T00:00:00Z' })
    db.set(keyOf(r), next)
    return next
  })
  merge = vi.fn(async (items: ProgressItem[]) => {
    this.check()
    const db = this.users[this.current]!
    for (const i of items) db.set(keyOf(i), mergeItem(db.get(keyOf(i)), i))
    return [...db.values()]
  })
  check() { if (this.down) throw new ApiError(0, 'unavailable', 'нет связи') }
}

describe('mergeItem', () => {
  const old = item('s', { completed: true, code: 'old' }), fresh = item('s', { code: 'new', updatedAt: '2027-01-01T10:00:00.5Z' })
  it('сохраняет completed и берёт более новый код в любом порядке', () => {
    for (const m of [mergeItem(old, fresh), mergeItem(fresh, old)]) expect(m).toMatchObject({ completed: true, code: 'new' })
  })
  it('не теряет код, если в новой записи его нет', () => {
    expect(mergeItem(old, { ...fresh, code: null }).code).toBe('old')
  })
  it('сравнивает время, а не строки', () => {
    const go = item('s', { code: 'go', updatedAt: '2027-01-01T13:00:00.123456789+03:00' })
    expect(mergeItem(go, item('s', { code: 'js', updatedAt: '2027-01-01T10:00:01.000Z' })).code).toBe('js')
  })
})

describe('ProgressStore', () => {
  let server: Server, memory: Memory, store: ProgressStore
  beforeEach(() => { server = new Server(); memory = new Memory(); store = new ProgressStore(server, memory) })

  it('гость хранит прогресс локально и видит его после перезагрузки', () => {
    store.openGuest()
    store.update(ref('1'), { completed: true })
    store.update(ref('2'), { code: 'x' })
    const again = new ProgressStore(server, memory)
    again.openGuest()
    expect(again.getState().items.get('go/l/1')?.completed).toBe(true)
    expect(again.getState().items.get('go/l/2')?.code).toBe('x')
    expect(server.put).not.toHaveBeenCalled()
  })
  it('при входе сливает гостевой прогресс и убирает его из браузера', async () => {
    server.users.a!.set('go/l/2', item('2', { completed: true }))
    store.openGuest()
    store.update(ref('1'), { completed: true })
    await store.openUser('a')
    expect([...store.getState().items.keys()].sort()).toEqual(['go/l/1', 'go/l/2'])
    expect(memory.data.has('stackstep:guest')).toBe(false)
  })
  it('если слияние не удалось, гостевой прогресс остаётся', async () => {
    store.openGuest()
    store.update(ref('1'), { completed: true })
    server.down = true
    await store.openUser('a')
    expect(memory.data.has('stackstep:guest')).toBe(true)
    server.down = false
    await store.openUser('a')
    expect(server.users.a!.get('go/l/1')?.completed).toBe(true)
  })
  it('не переносит прогресс одного аккаунта гостю и другому аккаунту', async () => {
    await store.openUser('a')
    store.update(ref('1'), { completed: true })
    await store.settle()
    store.openGuest()
    expect(store.getState().items.size).toBe(0)
    server.current = 'b'
    await store.openUser('b')
    await settle()
    expect(store.getState().items.size).toBe(0)
    expect(server.users.b!.size).toBe(0)
  })
  it('неотправленное хранится отдельно и уходит только при входе того же пользователя', async () => {
    await store.openUser('a')
    server.down = true
    store.update(ref('1'), { completed: true })
    await settle()
    expect(store.getState().unsynced).toBe(true)
    store.openGuest()
    server.down = false
    server.current = 'b'
    await store.openUser('b')
    await settle()
    expect(server.users.b!.size).toBe(0)
    server.current = 'a'
    await store.openUser('a')
    expect(store.getState().items.get('go/l/1')?.completed).toBe(true)
    await settle()
    expect(server.users.a!.get('go/l/1')?.completed).toBe(true)
  })
  it('объединяет частые правки кода в один запрос', async () => {
    await store.openUser('a')
    for (const c of ['a', 'ab', 'abc']) store.update(ref('1'), { code: c })
    await store.flush()
    expect(server.put).toHaveBeenCalledTimes(1)
    expect(server.users.a!.get('go/l/1')?.code).toBe('abc')
  })
  it('сообщает об истёкшей сессии', async () => {
    await store.openUser('a')
    store.onUnauthorized = vi.fn()
    server.put.mockRejectedValueOnce(new ApiError(401, 'unauthorized', ''))
    store.update(ref('1'), { completed: true })
    await settle()
    expect(store.onUnauthorized).toHaveBeenCalled()
  })
})

it('гостевой прогресс режется на части до 3 МБ', () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ course: 'go', lesson: 'l', step: `s${i}`, completed: true, code: 'ы'.repeat(30_000), updatedAt: '2027-01-01T00:00:00Z' }))
  const parts = mergeChunks(items)
  expect(parts.flat()).toEqual(items)
  for (const p of parts) expect(new TextEncoder().encode(JSON.stringify({ items: p })).length).toBeLessThan(4_000_000)
  expect(mergeChunks([])).toEqual([])
})
