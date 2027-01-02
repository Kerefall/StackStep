// Импортировать первым: env.ts заменит эти функции одноимёнными из happy-dom.
export const post = (globalThis.postMessage as ((m: unknown) => void) | undefined)?.bind(globalThis) as (m: unknown) => void
export const listen = globalThis.addEventListener.bind(globalThis)

/** Прототип настоящего navigator: имя займёт navigator из DOM-эмуляции, а прототип остаётся доступен. */
export const navigatorProto = (() => {
  const nav = (globalThis as { navigator?: object }).navigator
  return nav ? Object.getPrototypeOf(nav) as object : undefined
})()
