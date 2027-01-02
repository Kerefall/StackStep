// Всё о прогрессе считается из записей «шаг пройден» и их времени.
import type { CourseDetail, LessonOutline, ModuleOutline, ProgressItem, StepRef } from '../api/types'

type Items = ReadonlyMap<string, ProgressItem>

export const isDone = (items: Items, course: string, lesson: string, step: string) => !!items.get(`${course}/${lesson}/${step}`)?.completed

export interface Count { done: number; total: number }

export const lessonSteps = (items: Items, course: string, l: LessonOutline): Count =>
  ({ done: l.steps.filter(s => isDone(items, course, l.slug, s.key)).length, total: l.steps.length })

export const lessonDone = (items: Items, course: string, l: LessonOutline) =>
  l.steps.length > 0 && l.steps.every(s => isDone(items, course, l.slug, s.key))

export const moduleLessons = (items: Items, course: string, m: ModuleOutline): Count =>
  ({ done: m.lessons.filter(l => lessonDone(items, course, l)).length, total: m.lessons.length })

export function courseSteps(items: Items, c: CourseDetail): Count {
  const counts = c.modules.flatMap(m => m.lessons).map(l => lessonSteps(items, c.slug, l))
  return { done: counts.reduce((n, x) => n + x.done, 0), total: counts.reduce((n, x) => n + x.total, 0) }
}

/** Не показывает 100%, пока что-то осталось, и 0%, если начало положено. */
export function percent({ done, total }: Count): number {
  if (!total || !done) return 0
  if (done >= total) return 100
  return Math.min(99, Math.max(1, Math.round(done / total * 100)))
}

const time = (i: ProgressItem) => Date.parse(i.updatedAt) || 0

export function lastActivity(items: Items, course?: string): ProgressItem | undefined {
  let last: ProgressItem | undefined
  for (const i of items.values()) if ((!course || i.course === course) && (!last || time(i) > time(last))) last = i
  return last
}

export interface NextStep { lesson: LessonOutline; module: ModuleOutline; step: string; started: boolean }

/** Первый непройденный шаг последнего урока, иначе следующего незавершённого. null: курс пройден. */
export function nextStep(items: Items, c: CourseDetail): NextStep | null {
  const flat = c.modules.flatMap(module => module.lessons.map(lesson => ({ module, lesson })))
  const last = lastActivity(items, c.slug)
  const at = Math.max(0, flat.findIndex(x => x.lesson.slug === last?.lesson))
  for (const { module, lesson } of [...flat.slice(at), ...flat.slice(0, at)]) {
    const step = lesson.steps.find(s => !isDone(items, c.slug, lesson.slug, s.key))
    if (step) return { module, lesson, step: step.key, started: !!last }
  }
  return null
}

export function sameDay(iso: string, now: Date): boolean {
  const d = new Date(iso)
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()
}

/** Уроки, завершённые сегодня: все шаги пройдены, последний из них сегодня. */
export function lessonsToday(items: Items, courses: CourseDetail[], now = new Date()): number {
  let n = 0
  for (const c of courses) for (const m of c.modules) for (const l of m.lessons) {
    if (lessonDone(items, c.slug, l) && l.steps.some(s => sameDay(items.get(`${c.slug}/${l.slug}/${s.key}`)!.updatedAt, now))) n++
  }
  return n
}

export const coursesToday = (items: Items, now = new Date()): string[] =>
  [...new Set([...items.values()].filter(i => i.completed && sameDay(i.updatedAt, now)).map(i => i.course))]

export interface Skipped { module: ModuleOutline; lesson: LessonOutline; steps: StepRef[] }

/** Непройденные шаги в уроках, которые начаты или остались позади. */
export function skippedSteps(items: Items, c: CourseDetail): Skipped[] {
  const flat = c.modules.flatMap(module => module.lessons.map(lesson => ({ module, lesson })))
  const done = flat.map(x => lessonSteps(items, c.slug, x.lesson).done)
  const last = done.findLastIndex(n => n > 0)
  return flat.flatMap(({ module, lesson }, i) => {
    if (!done[i] && i >= last) return []
    const steps = lesson.steps.filter(s => !isDone(items, c.slug, lesson.slug, s.key))
    return steps.length ? [{ module, lesson, steps }] : []
  })
}
