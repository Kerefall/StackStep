import { describe, expect, it } from 'vitest'
import { askRequest, cutBytes, type AskInput } from '../src/lesson/askRequest'
import type { Report } from '../src/runners/types'

const base: AskInput = { course: 'go', lesson: 'l', step: 's', type: 'code', mode: 'ask', question: ' что? ', history: [] }
const report: Report = { mode: 'check', passed: false, tests: [{ name: 'сумма', passed: false, expected: '5', actual: '6' }], output: '', ms: 1 }
const size = (s: string) => new TextEncoder().encode(s).length

describe('запрос к помощнику', () => {
  it('режет по байтам, не разрывая символ', () => {
    expect(cutBytes('ая😀', 5)).toBe('ая')
    expect(cutBytes('ая😀', 8)).toBe('ая😀')
  })
  it('не шлёт код и результат в теории и квизе', () => {
    for (const type of ['theory', 'quiz'] as const) {
      const body = askRequest({ ...base, type, code: 'x', report })
      expect(body).toEqual({ course: 'go', lesson: 'l', step: 's', mode: 'ask', question: 'что?', history: [] })
    }
  })
  it('укладывает код, результат и историю в пределы', () => {
    const history = Array.from({ length: 10 }, (_, i) => ({ role: i % 2 ? 'assistant' as const : 'user' as const, text: `${i}${'😀'.repeat(3000)}` }))
    const body = askRequest({ ...base, code: 'я'.repeat(20000), report: { ...report, output: 'ы'.repeat(9000) }, history: [...history, { role: 'user', text: '  ' }] })
    // Node может недописать последний символ, главное не превысить предел.
    expect(size(body.code!)).toBeLessThanOrEqual(16 * 1024)
    expect(size(body.code!)).toBeGreaterThan(16 * 1024 - 4)
    expect(size(body.result!)).toBeLessThanOrEqual(4 * 1024)
    expect(body.result).toContain('Ожидалось:\n5\nПолучено:\n6')
    expect(body.history.length).toBeLessThanOrEqual(6)
    expect(body.history.at(-1)!.text.startsWith('9')).toBe(true)
    for (const t of body.history) expect(Array.from(t.text).length).toBe(2000)
    expect(size(JSON.stringify(body))).toBeLessThan(64 * 1024)
  })
})
