import { describe, expect, it } from 'vitest'
import type { CourseDetail } from '../src/api/types'
import { runLimited } from '../src/lib/pool'
import { searchLessons } from '../src/lib/search'

const lesson = (slug: string, title: string, summary: string) => ({ slug, title, summary, minutes: 5, steps: [] })
const course: CourseDetail = {
  slug: 'sql', title: 'SQL', description: '', language: 'sql', level: '', lessonCount: 3, stepCount: 0,
  modules: [
    { slug: 'a', title: 'Про join', lessons: [lesson('m', 'Порядок', 'Строки')] },
    { slug: 'b', title: 'Связи', lessons: [lesson('s', 'Ключи', 'Нужны для JOIN'), lesson('t', 'LEFT JOIN', 'Все строки слева')] },
  ],
}

describe('searchLessons', () => {
  it('ставит название выше описания, описание выше модуля', () => {
    expect(searchLessons([course], ' Join ').map(f => f.lesson.slug)).toEqual(['t', 's', 'm'])
  })
  it('не спотыкается об окончания и ё', () => {
    const c = { ...course, modules: [{ slug: 'm', title: '', lessons: [lesson('z', 'Замыкания', 'Счётчик')] }] }
    for (const q of ['замыкание', 'счетчик']) expect(searchLessons([c], q)).toHaveLength(1)
  })
  it('пустой запрос и промах ничего не дают', () => {
    expect(searchLessons([course], '  ')).toEqual([])
    expect(searchLessons([course], 'замыкание')).toEqual([])
  })
})

describe('runLimited', () => {
  it('выполняет всё, не больше limit одновременно', async () => {
    let now = 0, top = 0
    const done: number[] = []
    await runLimited([1, 2, 3, 4, 5, 6, 7, 8, 9], 4, async n => {
      top = Math.max(top, ++now)
      await new Promise(r => setTimeout(r, 2))
      now--; done.push(n)
    })
    expect(top).toBe(4)
    expect(done).toHaveLength(9)
  })
  it('останавливается по просьбе', async () => {
    const done: number[] = []
    await runLimited([1, 2, 3], 1, n => { done.push(n); return Promise.resolve() }, () => done.length > 0)
    expect(done).toEqual([1])
  })
})
