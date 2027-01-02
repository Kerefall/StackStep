import { expect, it } from 'vitest'
import type { CourseDetail, ProgressItem, QuizData } from '../src/api/types'
import { gradeQuiz } from '../src/lib/quiz'
import { lessonsToday, nextStep, percent, skippedSteps } from '../src/lib/learning'
import { firstDifference } from '../src/runners/verdict'

const lesson = (slug: string, keys: string[]) => ({ slug, title: slug, summary: '', minutes: 5, steps: keys.map(key => ({ key, type: 'theory' as const, title: key })) })
const course = {
  slug: 'go', title: '', description: '', language: 'go', level: '', lessonCount: 3, stepCount: 5,
  modules: [{ slug: 'm1', title: '', lessons: [lesson('a', ['1', '2']), lesson('b', ['1', '2'])] }, { slug: 'm2', title: '', lessons: [lesson('c', ['1'])] }],
} satisfies CourseDetail
const now = new Date(2027, 0, 5, 15)
const items = (list: [string, number][]) => new Map(list.map(([k, hoursAgo]): [string, ProgressItem] => {
  const [l, s] = k.split('/') as [string, string]
  return [`go/${k}`, { course: 'go', lesson: l, step: s, completed: true, code: null, updatedAt: new Date(now.getTime() - hoursAgo * 36e5).toISOString() }]
}))

it('находит следующий шаг', () => {
  expect(nextStep(new Map(), course)).toMatchObject({ lesson: { slug: 'a' }, step: '1', started: false })
  expect(nextStep(items([['b/1', 1]]), course)).toMatchObject({ lesson: { slug: 'b' }, step: '2', started: true })
  expect(nextStep(items([['b/1', 2], ['b/2', 1]]), course)).toMatchObject({ lesson: { slug: 'c' }, step: '1' })
  expect(nextStep(items([['c/1', 1]]), course)).toMatchObject({ lesson: { slug: 'a' }, step: '1' })
  expect(nextStep(items([['a/1', 5], ['a/2', 4], ['b/1', 3], ['b/2', 2], ['c/1', 1]]), course)).toBeNull()
})
it('собирает шаги, оставшиеся без решения', () => {
  const list = (done: [string, number][]) => skippedSteps(items(done), course).map(x => `${x.lesson.slug}:${x.steps.map(s => s.key).join()}`)
  expect(list([])).toEqual([])
  expect(list([['a/1', 1]])).toEqual(['a:2'])
  expect(list([['b/1', 1]])).toEqual(['a:1,2', 'b:2'])
  expect(list([['c/1', 1]])).toEqual(['a:1,2', 'b:1,2'])
  expect(list([['a/1', 1], ['a/2', 1]])).toEqual([])
})
it('считает уроки за сегодня', () => {
  expect(lessonsToday(items([['a/1', 30], ['a/2', 1], ['b/1', 1], ['c/1', 30]]), [course], now)).toBe(1)
})
it('не округляет процент до 0 и 100', () => {
  expect([percent({ done: 1, total: 900 }), percent({ done: 899, total: 900 }), percent({ done: 900, total: 900 }), percent({ done: 0, total: 0 })]).toEqual([1, 99, 100, 0])
})
it('проверяет квиз', () => {
  const q: QuizData = { question: '', multiple: true, options: [true, false, true].map(correct => ({ text: '', correct, explanation: '' })) }
  expect(gradeQuiz(q, new Set([0, 2]))).toBe(true)
  expect(gradeQuiz(q, new Set([0]))).toBe(false)
  expect(gradeQuiz(q, new Set([0, 1, 2]))).toBe(false)
})
it('находит первую отличающуюся строку', () => {
  expect(firstDifference('a\nb ', 'a\nb\n')).toBeNull()
  expect(firstDifference('a\nx', 'a\nb')).toBe(2)
  expect(firstDifference('a', 'a\nb')).toBe(2)
})
