import { describe, expect, it } from 'vitest'
import { rememberPage, returnPath, safePath } from '../src/lib/returnPath'

describe('safePath', () => {
  it('принимает адреса этого сайта', () => {
    for (const p of ['/', '/courses/go', '/courses/go/a/b?finish', '/#courses']) expect(safePath(p)).toBe(p)
  })
  it('отклоняет чужие и странные', () => {
    for (const p of ['//evil.example', '/\\evil.example', '/\t/evil.example', '/\n/evil.example', 'https://evil.example', 'javascript:alert(1)', 'courses', '', '/.//evil.example', '/a\\b', null, 5])
      expect(safePath(p)).toBeNull()
  })
  it('не возвращает на вход и регистрацию', () => {
    for (const p of ['/login', '/register?next=/', '/reset#token']) expect(safePath(p)).toBeNull()
  })
})

describe('returnPath', () => {
  it('берёт next, затем from, затем прошлую страницу', () => {
    expect(returnPath('', null)).toBe('/')
    rememberPage({ pathname: '/courses/sql', search: '', hash: '' })
    rememberPage({ pathname: '/login', search: '', hash: '' })
    expect(returnPath('', null)).toBe('/courses/sql')
    expect(returnPath('', { from: '/profile' })).toBe('/profile')
    expect(returnPath('?next=%2Fcourses%2Fgo', { from: '/profile' })).toBe('/courses/go')
    expect(returnPath('?next=%2F%2Fevil.example', { from: '//evil.example' })).toBe('/courses/sql')
  })
})
