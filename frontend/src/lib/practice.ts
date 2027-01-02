// Повторение и тренажёр к зачёту: что спрашивать, что повторить и что помнить между заходами.
import type { CourseDetail, ModuleOutline, ProgressItem, StepType } from '../api/types'
import { lessonDone } from './learning'

type Items = ReadonlyMap<string, ProgressItem>
type Random = () => number

export interface Ref { lesson: string; step: string }
export const refKey = (r: Ref) => `${r.lesson}/${r.step}`

const stepsOf = (modules: ModuleOutline[], type: StepType): Ref[] =>
  modules.flatMap(m => m.lessons.flatMap(l => l.steps.filter(s => s.type === type).map(s => ({ lesson: l.slug, step: s.key }))))

export interface Candidate extends Ref { /** Когда урок был завершён. */ at: number }

/** Квизы завершённых уроков. */
export function reviewPool(items: Items, c: CourseDetail): Candidate[] {
  return c.modules.flatMap(m => m.lessons).filter(l => lessonDone(items, c.slug, l)).flatMap(l => {
    const at = Math.max(...l.steps.map(s => Date.parse(items.get(`${c.slug}/${l.slug}/${s.key}`)!.updatedAt) || 0))
    return l.steps.filter(s => s.type === 'quiz').map(s => ({ lesson: l.slug, step: s.key, at }))
  })
}

/** Случайная выборка без повторов: чем больше вес, тем вероятнее попасть в начало. */
function weighted<T>(list: readonly T[], weight: (x: T) => number, random: Random): T[] {
  return list.map(x => ({ x, k: random() ** (1 / weight(x)) })).sort((a, b) => b.k - a.k).map(v => v.x)
}
export const shuffled = <T>(list: readonly T[], random: Random = Math.random) => weighted(list, () => 1, random)

/** Давно пройденное весит до 4 раз больше свежего, ошибки ещё в 4 раза. */
export function reviewWeight(c: Candidate, missed: ReadonlySet<string>, now: number): number {
  const days = Math.min(30, Math.max(0, (now - c.at) / 86_400_000))
  return (1 + days / 10) * (missed.has(refKey(c)) ? 4 : 1)
}

export const pickReview = (pool: Candidate[], missed: ReadonlySet<string>, n = 10, now = Date.now(), random: Random = Math.random): Ref[] =>
  weighted(pool, c => reviewWeight(c, missed, now), random).slice(0, n).map(({ lesson, step }) => ({ lesson, step }))

export function applyAnswer(missed: ReadonlySet<string>, ref: Ref, right: boolean): Set<string> {
  const next = new Set(missed)
  if (right) next.delete(refKey(ref))
  else next.add(refKey(ref))
  return next
}

/** Уроки из ответов: где была хоть одна ошибка и где всё верно. */
export function verdicts(answers: { lesson: string; right: boolean }[]): { repeat: string[]; solid: string[] } {
  const all = [...new Set(answers.map(a => a.lesson))]
  const bad = new Set(answers.filter(a => !a.right).map(a => a.lesson))
  return { repeat: all.filter(l => bad.has(l)), solid: all.filter(l => !bad.has(l)) }
}

export const moduleDone = (items: Items, course: string, m: ModuleOutline) => m.lessons.every(l => lessonDone(items, course, l))

/** Модули, по которым есть о чём спросить. */
export const examModules = (c: CourseDetail) => c.modules.filter(m => stepsOf([m], 'quiz').length || stepsOf([m], 'code').length)

export interface TicketItem extends Ref {
  type: 'quiz' | 'code'
  chosen?: number[]
  code?: string
  /** Последняя проверка: какой код проверяли и прошёл ли он. */
  checked?: { code: string; passed: boolean }
}
export interface Ticket {
  phase: 'solving' | 'checking' | 'done'
  items: TicketItem[]
  current: number
  /** Когда кончается время, мс. */
  deadline?: number
}

/** Сначала вопросы, потом задачи. Кода не хватает: вместо него вопросы. */
export function buildTicket(c: CourseDetail, modules: ReadonlySet<string>, random: Random = Math.random, theory = 5, tasks = 2): TicketItem[] {
  const picked = c.modules.filter(m => modules.has(m.slug))
  const code = shuffled(stepsOf(picked, 'code'), random).slice(0, tasks)
  const quiz = shuffled(stepsOf(picked, 'quiz'), random).slice(0, theory + tasks - code.length)
  return [...quiz.map(r => ({ ...r, type: 'quiz' as const })), ...code.map(r => ({ ...r, type: 'code' as const }))]
}

export function parseTicket(raw: string | null): Ticket | null {
  try {
    const t = JSON.parse(raw ?? 'null') as Ticket | null
    const ok = t && ['solving', 'checking', 'done'].includes(t.phase) && Array.isArray(t.items) && t.items.length > 0
      && t.items.every(i => typeof i.lesson === 'string' && typeof i.step === 'string' && (i.type === 'quiz' || i.type === 'code'))
    return ok ? { ...t, current: Math.min(Math.max(0, t.current | 0), t.items.length - 1) } : null
  } catch { return null }
}

/** Хранилище, которое может отсутствовать или быть запрещено: тогда данные живут до перезагрузки. */
export function safeStore(get: () => Storage) {
  const memory = new Map<string, string>()
  return {
    read(key: string): string | null {
      if (memory.has(key)) return memory.get(key)!
      try { return get().getItem(key) } catch { return null }
    },
    write(key: string, value: string | null) {
      try {
        if (value === null) get().removeItem(key)
        else get().setItem(key, value)
        memory.delete(key)
      } catch {
        memory.set(key, value ?? 'null')
      }
    },
  }
}
type Store = ReturnType<typeof safeStore>

const missedKey = (owner: string, course: string) => `stackstep:missed:${owner}:${course}`

export function readMissed(store: Store, owner: string, course: string): Set<string> {
  try {
    const list = JSON.parse(store.read(missedKey(owner, course)) ?? '[]') as unknown
    return new Set(Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [])
  } catch { return new Set() }
}

export function remember(store: Store, owner: string, course: string, ref: Ref, right: boolean) {
  const next = applyAnswer(readMissed(store, owner, course), ref, right)
  store.write(missedKey(owner, course), next.size ? JSON.stringify([...next]) : null)
}

export const lasting = safeStore(() => localStorage)
export const perTab = safeStore(() => sessionStorage)
