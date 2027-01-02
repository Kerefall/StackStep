import { describe, expect, it, vi } from 'vitest'
import { createReporter, ownScript, type Report } from '../src/api/report'
import { ProgressStore, type ProgressApi } from '../src/state/progress'

describe('сообщения об ошибках', () => {
  it('каждое один раз, не больше пяти, без адресов почты и параметров', () => {
    const send = vi.fn<(r: Report) => void>()
    const report = createReporter(send, () => '/reset')
    const first = new Error('kid@mail.ru открыл https://s.ru/reset?token=SECRET')
    report(first)
    report(first)
    expect(send).toHaveBeenCalledTimes(1)
    expect(JSON.stringify(send.mock.calls)).not.toMatch(/SECRET|kid@/)
    for (let i = 0; i < 10; i++) report(new Error(`№${i} ${'я'.repeat(900)}`))
    expect(send).toHaveBeenCalledTimes(5)
    expect(Array.from(send.mock.calls[1]![0].message)).toHaveLength(500)
  })

  it('не отправляет строки и отмену и никогда не бросает', () => {
    const send = vi.fn(() => { throw new Error('нет сети') })
    const report = createReporter(send, () => '/')
    report('текст из программы ученика')
    report(Object.assign(new Error('отменено'), { name: 'AbortError' }))
    expect(send).not.toHaveBeenCalled()
    expect(() => { report(new Error('x')) }).not.toThrow()
    const rejected = createReporter(() => Promise.reject(new Error('нет сети')), () => '/')
    expect(() => { rejected(new Error('y')) }).not.toThrow()
  })

  it('берёт только свои скрипты', () => {
    expect(ownScript('https://s.ru/assets/a.js', 'https://s.ru')).toBe(true)
    for (const file of ['', 'blob:https://s.ru/1', 'chrome-extension://x/a.js', 'https://s.ru.evil.test/a.js']) {
      expect(ownScript(file, 'https://s.ru')).toBe(false)
    }
  })
})

describe('удаление аккаунта', () => {
  it('стирает очередь и гостевой прогресс, ничего не сливая обратно', async () => {
    const data = new Map<string, string>()
    const storage = {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => { data.set(k, v) },
      removeItem: (k: string) => { data.delete(k) },
    }
    const old = { course: 'go', lesson: 'l', step: 's', completed: true, code: 'мой код', updatedAt: '2027-01-01T10:00:00Z' }
    data.set('stackstep:guest', JSON.stringify([old]))
    data.set('stackstep:outbox:other', JSON.stringify([old]))
    const down = () => Promise.reject(new Error('нет связи'))
    const remote: ProgressApi = { list: () => Promise.resolve([]), put: vi.fn(down), merge: vi.fn(down) }
    const store = new ProgressStore(remote, storage)
    await store.openUser('a')
    store.update({ course: 'go', lesson: 'l', step: 't' }, { code: 'ещё код' })
    store.discard('a')
    await new Promise(r => setTimeout(r, 30))
    expect(store.getState().items.size).toBe(0)
    expect([...data.keys()]).toEqual(['stackstep:outbox:other'])
    expect(remote.put).not.toHaveBeenCalled()
  })
})
