/** Сообщения об ошибках самого сайта. Код учеников выполняется в воркерах и песочнице и сюда не попадает. */
const LIMIT = 5

export interface Report { message: string; stack: string; path: string }

const clean = (s: string) => s
  .replace(/[?#][^\s:)'"]*/g, '')
  .replace(/[^\s"'<>()/:]+(@|%40)[^\s"'<>()/:]+\.\p{L}{2,}/gu, '[email]')
const cut = (s: string, max: number) => Array.from(s).slice(0, max).join('')

/** Каждое сообщение один раз за загрузку страницы, не больше пяти. Никогда не бросает. */
export function createReporter(send: (r: Report) => unknown, path: () => string) {
  const seen = new Set<string>()
  return (error: unknown) => {
    try {
      if (!(error instanceof Error) || error.name === 'AbortError') return
      const message = cut(clean(`${error.name}: ${error.message}`), 500)
      if (seen.has(message) || seen.size >= LIMIT) return
      seen.add(message)
      void Promise.resolve(send({ message, stack: cut(clean(error.stack ?? ''), 2000), path: cut(path(), 200) })).catch(() => undefined)
    } catch { /* сообщение об ошибке не должно ломать страницу */ }
  }
}

export const report = createReporter(
  body => fetch('/api/client-errors', {
    method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  }),
  () => location.pathname,
)

/** Свои скрипты лежат на нашем домене: расширения браузера и blob-воркеры с кодом ученика отсеиваются. */
export const ownScript = (file: string, origin: string) => file.startsWith(`${origin}/`)

export function watchErrors() {
  addEventListener('error', e => { if (ownScript(e.filename, location.origin)) report(e.error) })
  addEventListener('unhandledrejection', e => {
    const stack = e.reason instanceof Error ? e.reason.stack : undefined
    if (stack?.includes(`${location.origin}/`)) report(e.reason)
  })
}
