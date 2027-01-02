import { describe, expect, it } from 'vitest'
import { harnessVerdict, normalize, sameResult, splitSQL, stdoutPassed } from '../src/runners/verdict'
import type { ProgramResult } from '../src/runners/types'

const result = (stdout: string, more: Partial<ProgramResult> = {}): ProgramResult =>
  ({ outcome: 'exit', exitCode: 0, stdout, stderr: '', ms: 1, ...more })

describe('stdout', () => {
  it('не учитывает CRLF, пробелы справа и пустые строки в конце', () => {
    expect(normalize('a  \r\nb\t\n\n\n')).toBe('a\nb')
    expect(stdoutPassed(result('5 \n\n'), '5')).toBe(true)
  })
  it('учитывает пробелы слева и пустые строки внутри', () => {
    expect(stdoutPassed(result(' 5'), '5')).toBe(false)
    expect(stdoutPassed(result('a\n\nb'), 'a\nb')).toBe(false)
  })
  it('не засчитывает верный вывод при ошибке и таймауте', () => {
    expect(stdoutPassed(result('5', { exitCode: 1 }), '5')).toBe(false)
    expect(stdoutPassed(result('5', { outcome: 'timeout' }), '5')).toBe(false)
  })
})

describe('harness', () => {
  it('разбирает строки и отделяет вывод', () => {
    const v = harnessVerdict(result('привет\n##PASS сумма\n##FAIL нули: получено 1: а ждали 0\n'))
    expect(v.passed).toBe(false)
    expect(v.tests).toEqual([{ name: 'сумма', passed: true }, { name: 'нули', passed: false, message: 'получено 1: а ждали 0' }])
    expect(v.output).toBe('привет\n')
  })
  it('требует хотя бы один PASS и нулевой код', () => {
    expect(harnessVerdict(result('')).passed).toBe(false)
    expect(harnessVerdict(result('##PASS a')).passed).toBe(true)
    expect(harnessVerdict(result('##PASS a', { exitCode: 2 })).passed).toBe(false)
  })
})

describe('sql', () => {
  it('делит операторы с учётом строк, комментариев и триггеров', () => {
    expect(splitSQL("SELECT ';'; -- a;b\nSELECT 2;")).toEqual(["SELECT ';'", 'SELECT 2'])
    const trigger = 'CREATE TRIGGER t AFTER INSERT ON a BEGIN UPDATE a SET x = CASE WHEN 1 THEN 2 END; DELETE FROM b; END'
    expect(splitSQL(`${trigger}; SELECT 1`)).toEqual([trigger, 'SELECT 1'])
  })
  const t = (...rows: unknown[][]) => ({ columns: ['x'], rows })
  it('сравнивает строки', () => {
    expect(sameResult(t([1], [2]), t([2], [1]), false)).toBe(true)
    expect(sameResult(t([1], [2]), t([2], [1]), true)).toBe(false)
    expect(sameResult(t([0.1 + 0.2]), t([0.3]), true)).toBe(true)
    expect(sameResult(t([1]), t(['1']), false)).toBe(false)
    expect(sameResult(t([null]), t([0]), false)).toBe(false)
    expect(sameResult(null, t([1]), false)).toBe(false)
    expect(sameResult({ columns: ['a', 'b'], rows: [] }, t(), false)).toBe(false)
  })
})
