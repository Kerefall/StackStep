/** Бесплатный сервер засыпает и просыпается до минуты, поэтому чтение повторяется. */
const RETRY_WINDOW = 100_000
const SLOW_AFTER = 4_000

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message) }
}

interface Options {
  signal?: AbortSignal
  retry?: boolean
  keepalive?: boolean
  /** Долгий ответ здесь обычен и не значит, что сервер спит. */
  quiet?: boolean
}

const listeners = new Set<() => void>()
const slow = new Set<symbol>()
export const serverWaking = {
  get: () => slow.size > 0,
  subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } },
}
function setSlow(id: symbol, on: boolean) {
  const before = slow.size > 0
  if (on) slow.add(id)
  else slow.delete(id)
  if (before !== slow.size > 0) listeners.forEach(fn => { fn() })
}

const sleep = (ms: number, signal?: AbortSignal) => new Promise<void>((resolve, reject) => {
  const t = setTimeout(resolve, ms)
  signal?.addEventListener('abort', () => { clearTimeout(t); reject(signal.reason as Error) }, { once: true })
})

const OFFLINE = new ApiError(0, 'unavailable', 'Сервер не отвечает. Проверьте соединение и попробуйте ещё раз.')

async function once<T>(method: string, path: string, body: unknown, o: Options): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method, signal: o.signal, keepalive: o.keepalive, credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    if (o.signal?.aborted) throw e
    throw OFFLINE
  }
  if (res.status === 204) return undefined as T
  const json = res.headers.get('content-type')?.includes('json') ? await res.json().catch(() => null) as Record<string, unknown> | null : null
  if (res.ok && json) return json as T
  const err = json?.error as { code?: string; message?: string } | undefined
  if (err?.message) throw new ApiError(res.status, err.code ?? 'error', err.message)
  // Без JSON отвечает не приложение, а прокси хостинга: сервер ещё просыпается.
  throw res.ok || res.status >= 502 ? OFFLINE : new ApiError(res.status, 'error', 'Не получилось выполнить запрос. Попробуйте ещё раз.')
}

async function request<T>(method: string, path: string, body?: unknown, o: Options = {}): Promise<T> {
  const id = Symbol(path)
  const timer = o.quiet ? undefined : setTimeout(() => { setSlow(id, true) }, SLOW_AFTER)
  const deadline = Date.now() + RETRY_WINDOW
  try {
    for (let attempt = 0; ; attempt++) {
      try {
        return await once<T>(method, path, body, o)
      } catch (e) {
        const wait = Math.min(1000 * 1.6 ** attempt, 8000)
        if (e !== OFFLINE || !(o.retry ?? method === 'GET') || Date.now() + wait > deadline) throw e
        await sleep(wait, o.signal)
      }
    }
  } finally {
    clearTimeout(timer)
    setSlow(id, false)
  }
}

export const http = {
  get: <T>(path: string, o?: Options) => request<T>('GET', path, undefined, o),
  post: <T>(path: string, body?: unknown, o?: Options) => request<T>('POST', path, body, o),
  put: <T>(path: string, body: unknown, o?: Options) => request<T>('PUT', path, body, o),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  delete: (path: string, body?: unknown) => request<undefined>('DELETE', path, body),
}

export const errorMessage = (e: unknown): string => e instanceof ApiError ? e.message : 'Что-то пошло не так. Попробуйте ещё раз.'
