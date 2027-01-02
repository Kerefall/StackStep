import { describe, expect, it } from 'vitest'
import type { CourseDetail, ProgressItem } from '../src/api/types'
import { buildTicket, parseTicket, pickReview, readMissed, refKey, remember, reviewPool, reviewWeight, safeStore, verdicts } from '../src/lib/practice'

const lesson = (slug: string, ...types: ('theory' | 'quiz' | 'code')[]) =>
  ({ slug, title: slug, summary: '', minutes: 5, steps: types.map((type, i) => ({ key: `${type}${i}`, type, title: type })) })
const course = {
  slug: 'js', modules: [
    { slug: 'a', title: 'A', lessons: [lesson('one', 'theory', 'quiz'), lesson('two', 'quiz', 'quiz', 'code')] },
    { slug: 'b', title: 'B', lessons: [lesson('three', 'quiz', 'code', 'code')] },
  ],
} as CourseDetail
const items = new Map<string, ProgressItem>()
const done = (l: string, step: string, updatedAt = '2027-01-01T00:00:00Z') =>
  items.set(`js/${l}/${step}`, { course: 'js', lesson: l, step, completed: true, code: null, updatedAt })
done('one', 'theory0')
done('one', 'quiz1', '2026-12-01T00:00:00Z')
done('two', 'quiz0')

describe('повторение', () => {
  it('берёт квизы только завершённых уроков', () => {
    expect(reviewPool(items, course).map(refKey)).toEqual(['one/quiz1'])
  })
  it('старое и ошибки весят больше', () => {
    const now = Date.parse('2027-01-02T00:00:00Z')
    const old = { lesson: 'x', step: 'q', at: now - 30 * 86_400_000 }
    const fresh = { lesson: 'y', step: 'q', at: now }
    expect(reviewWeight(old, new Set(), now)).toBeGreaterThan(reviewWeight(fresh, new Set(), now))
    expect(reviewWeight(fresh, new Set(['y/q']), now)).toBe(4)
    expect(pickReview([fresh, old], new Set(), 1, now, () => 0.5)).toEqual([{ lesson: 'x', step: 'q' }])
  })
  it('не больше заданного числа и без повторов', () => {
    const pool = Array.from({ length: 30 }, (_, i) => ({ lesson: `l${i}`, step: 'q', at: 0 }))
    expect(new Set(pickReview(pool, new Set()).map(refKey)).size).toBe(10)
  })
  it('ошибка помнится до верного ответа, отдельно для каждого', () => {
    const data = new Map<string, string>()
    const store = safeStore(() => ({ getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v) }, removeItem: (k: string) => { data.delete(k) } }) as Storage)
    remember(store, 'guest', 'js', { lesson: 'one', step: 'quiz1' }, false)
    expect([...readMissed(store, 'guest', 'js')]).toEqual(['one/quiz1'])
    expect(readMissed(store, '5', 'js').size).toBe(0)
    remember(store, 'guest', 'js', { lesson: 'one', step: 'quiz1' }, true)
    expect(data.size).toBe(0)
  })
  it('работает без хранилища', () => {
    const store = safeStore(() => { throw new Error('запрещено') })
    remember(store, 'guest', 'js', { lesson: 'one', step: 'q' }, false)
    expect(readMissed(store, 'guest', 'js').size).toBe(1)
    remember(store, 'guest', 'js', { lesson: 'one', step: 'q' }, true)
    expect(readMissed(store, 'guest', 'js').size).toBe(0)
  })
  it('делит уроки на повторить и уверенные', () => {
    expect(verdicts([{ lesson: 'a', right: true }, { lesson: 'b', right: true }, { lesson: 'a', right: false }])).toEqual({ repeat: ['a'], solid: ['b'] })
  })
})

describe('билет', () => {
  it('сначала вопросы, потом две задачи из выбранных модулей', () => {
    const t = buildTicket(course, new Set(['a', 'b']))
    expect(t.map(i => i.type)).toEqual(['quiz', 'quiz', 'quiz', 'quiz', 'code', 'code'])
    expect(buildTicket(course, new Set(['b'])).every(i => i.lesson === 'three')).toBe(true)
  })
  it('вместо недостающих задач вопросы', () => {
    expect(buildTicket(course, new Set(['a']), Math.random, 1, 2).map(i => i.type)).toEqual(['quiz', 'quiz', 'code'])
  })
  it('отбрасывает испорченное сохранение', () => {
    expect(parseTicket('{')).toBeNull()
    expect(parseTicket('{"phase":"solving","items":[]}')).toBeNull()
    expect(parseTicket('{"phase":"solving","current":9,"items":[{"lesson":"a","step":"b","type":"quiz"}]}')?.current).toBe(0)
  })
})
