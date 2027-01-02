// Страница уже нарисована сборкой (scripts/prerender.ts): React запускается, когда готов показать не меньше.
import { api } from '../api'
import type { router as Router } from '../router'
import { progress } from '../state/progress'
import { preload, settled } from './resource'

const load = <T>(key: string, loader: () => Promise<T>) => { preload(key, loader); return settled(key) }

function data(path: string) {
  const [, section, course, lesson] = path.split('/')
  if (!section) return [load('courses', api.courses)]
  if (section !== 'courses' || !course) return []
  const outline = load(`course:${course}`, () => api.course(course))
  if (!lesson) return [outline]
  const ready = new Promise<void>(done => {
    const check = () => { if (progress.getState().ready) { off(); done() } }
    const off = progress.subscribe(check)
    check()
  })
  return [outline, ready, load(`lesson:${course}/${lesson}`, () => api.lesson(course, lesson))]
}

export function firstPaint(root: HTMLElement, router: typeof Router, render: () => void) {
  if (!root.querySelector('[data-prerender]')) { render(); return }
  const start = location.pathname
  // Описание и canonical относятся только к открытой странице (шаги урока — та же страница).
  const off = router.subscribe(({ location: { pathname } }) => {
    if (pathname === start || (start.split('/').length === 4 && pathname.startsWith(`${start}/`))) return
    off()
    for (const e of document.head.querySelectorAll('[data-seo]')) if (e.tagName === 'TITLE') e.textContent = 'StackStep'; else e.remove()
  })
  const routed = new Promise<void>(done => {
    if (router.state.initialized) { done(); return }
    const stop = router.subscribe(s => { if (s.initialized) { stop(); done() } })
  })
  // Если сервер долго отвечает, приложение запускается всё равно.
  void Promise.race([Promise.all([routed, ...data(start)]), new Promise(r => setTimeout(r, 4000))]).then(render)
}
