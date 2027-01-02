// Поиск уроков по названию, описанию и названию модуля.
import type { CourseDetail, LessonOutline, ModuleOutline } from '../api/types'

const plain = (s: string) => s.toLowerCase().replaceAll('ё', 'е')

/** У одного русского слова отбрасывается окончание: «замыкание» находит «замыкания». */
const needle = (q: string) => {
  const s = plain(q.trim())
  return /^[а-я]+$/.test(s) ? s.replace(/^(.{4,}?)[аеиоуыэюяйь]{1,2}$/, '$1') : s
}

export const matchesLesson = (l: LessonOutline, moduleTitle: string, query: string) =>
  plain(`${l.title} ${l.summary} ${moduleTitle}`).includes(needle(query))

export interface Found { course: CourseDetail; module: ModuleOutline; lesson: LessonOutline }

/** Сначала совпадения в названии, затем в описании, затем только в названии модуля. */
export function searchLessons(courses: CourseDetail[], query: string): Found[] {
  const q = needle(query)
  if (!q) return []
  const ranks: Found[][] = [[], [], []]
  for (const course of courses) for (const module of course.modules) for (const lesson of module.lessons) {
    if (!matchesLesson(lesson, module.title, query)) continue
    const rank = plain(lesson.title).includes(q) ? 0 : plain(lesson.summary).includes(q) ? 1 : 2
    ranks[rank]!.push({ course, module, lesson })
  }
  return ranks.flat()
}
