// Куда вернуть после входа и регистрации. Только адреса этого сайта.
const AUTH = /^\/(login|register|reset)\/?($|[?#])/

/** null: адрес чужой, странный или сам ведёт на вход. */
export function safePath(path: unknown): string | null {
  // Обратную косую и управляющие знаки браузер может превратить в «//другой.сайт».
  // eslint-disable-next-line no-control-regex
  if (typeof path !== 'string' || !/^\/(?!\/)[^\\\u0000-\u001f]*$/.test(path) || AUTH.test(path)) return null
  return new URL(path, 'https://site.invalid').pathname.startsWith('//') ? null : path
}

let last: string | null = null

/** Запоминает последнюю обычную страницу: ссылки «Войти» в шапке ничего не передают. */
export function rememberPage({ pathname, search, hash }: { pathname: string; search: string; hash: string }) {
  last = safePath(pathname + search + hash) ?? last
}

export function returnPath(search: string, state: unknown): string {
  return safePath(new URLSearchParams(search).get('next'))
    ?? safePath((state as { from?: unknown } | null)?.from)
    ?? last ?? '/'
}
