import { useEffect, useSyncExternalStore } from 'react'

interface Entry<T> { data?: T; error?: unknown; loading: boolean; stale?: boolean }

const IDLE: Entry<never> = { loading: true }
const entries = new Map<string, Entry<unknown>>()
const listeners = new Set<() => void>()
const emit = () => { listeners.forEach(fn => { fn() }) }
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }

function load<T>(key: string, loader: () => Promise<T>) {
  const entry: Entry<unknown> = { data: entries.get(key)?.data, loading: true }
  const put = (next: Entry<unknown>) => { if (entries.get(key) === entry) { entries.set(key, next); emit() } }
  entries.set(key, entry)
  emit()
  loader().then(data => { put({ data, loading: false }) }, (error: unknown) => { put({ data: entry.data, error, loading: false }) })
}

/** Данные с этим началом ключа загрузятся заново, а до ответа останутся на экране. */
export function invalidate(prefix: string) {
  for (const [k, e] of entries) if (k.startsWith(prefix)) entries.set(k, { ...e, stale: true })
  emit()
}

/** Полностью забывает данные, например при смене пользователя. */
export function forget(prefix: string) {
  for (const k of [...entries.keys()]) if (k.startsWith(prefix)) entries.delete(k)
  emit()
}

const missing = (key: string) => { const e = entries.get(key); return !e || !!e.stale }

export interface Resource<T> { data?: T; error?: unknown; loading: boolean; reload: () => void }

/** key = null: ничего не загружать. Данные с одним ключом загружаются один раз. */
export function useResource<T>(key: string | null, loader: () => Promise<T>): Resource<T> {
  const entry = useSyncExternalStore(subscribe, () => (key === null ? IDLE : entries.get(key) ?? IDLE)) as Entry<T>
  useEffect(() => { if (key !== null && missing(key)) load(key, loader) })
  return { ...entry, reload: () => { if (key !== null) load(key, loader) } }
}

/** Несколько ресурсов сразу; ещё не загруженные пропускаются. */
export function useResources<T>(items: { key: string; loader: () => Promise<T> }[]): T[] {
  useSyncExternalStore(subscribe, () => items.map(i => (entries.get(i.key)?.data ? 1 : failed(i.key) ? 2 : 0)).join(''))
  useEffect(() => { for (const i of items) if (missing(i.key)) load(i.key, i.loader) })
  return items.flatMap(i => { const d = entries.get(i.key)?.data as T | undefined; return d ? [d] : [] })
}

/** Загрузка закончилась ошибкой, и показать нечего. */
export function failed(key: string): boolean { const e = entries.get(key); return !!e && !e.loading && !e.data }

/** Ждёт конца загрузки, удачной или нет. */
export const settled = (key: string) => new Promise<void>(done => {
  const check = () => { if (entries.get(key)?.loading === false) { off(); done() } }
  const off = subscribe(check)
  check()
})

export function preload<T>(key: string, loader: () => Promise<T>) { if (missing(key)) load(key, loader) }
