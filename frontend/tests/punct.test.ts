import { describe, expect, it } from 'vitest'
import { straighten, straightenValue } from '../src/lib/punct'

describe('умная пунктуация iOS', () => {
  it('кавычки становятся прямыми', () => {
    for (const q of '“”„') expect(straighten('', q)).toBe('"')
    for (const q of '‘’') expect(straighten('', q)).toBe("'")
    for (const c of ['«', '»', '"', 'a', '“”']) expect(straighten('', c)).toBeNull()
  })
  it('тире заменяется только вместо дефиса', () => {
    expect(straighten('-', '—')).toBe('--')
    expect(straighten('-', '–')).toBe('--')
    expect(straighten('', '—')).toBeNull()
  })
  it('правит значение поля и ставит курсор после замены', () => {
    expect(straightenValue('git log -', 'git log —')).toEqual({ value: 'git log --', caret: 10 })
    expect(straightenValue('echo  x', 'echo “ x')).toEqual({ value: 'echo " x', caret: 6 })
    expect(straightenValue('тире ', 'тире —')).toBeNull()
  })
})
