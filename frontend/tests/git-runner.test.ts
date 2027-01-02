import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { runner } from '../src/runners/git'
import { check, editorCommand, Shell } from '../src/runners/git/engine'
import type { WorkerRequest } from '../src/runners/git/host'
import type { Task } from '../src/runners/types'

/** Вместо настоящего воркера: тот же git.worker.ts в этом же потоке. */
let handle: (data: WorkerRequest) => void
let current: FakeWorker
class FakeWorker {
  onmessage: ((e: { data: unknown }) => void) | null = null
  onerror = null
  terminated = false
  postMessage(data: WorkerRequest) {
    current = this // eslint-disable-line @typescript-eslint/no-this-alias
    queueMicrotask(() => { handle(structuredClone(data)) })
  }
  terminate() { this.terminated = true }
}

beforeAll(async () => {
  vi.stubGlobal('Worker', FakeWorker)
  vi.stubGlobal('postMessage', (data: unknown) => { current.onmessage?.({ data: structuredClone(data) }) })
  vi.stubGlobal('onmessage', null)
  await import('../src/runners/git/git.worker')
  const onmessage = globalThis.onmessage as unknown as (e: { data: WorkerRequest }) => void
  handle = data => { onmessage({ data }) }
})
afterEach(() => { vi.useRealTimers() })

const root = fileURLToPath(new URL('../../content/git/lessons', import.meta.url))
const tasks = readdirSync(root).flatMap(lesson => {
  const dir = join(root, lesson)
  const read = (f: string) => readFileSync(join(dir, f), 'utf8')
  const { steps } = JSON.parse(read('lesson.json')) as { steps: { key: string; type: string; starter: string; solution: string; check: { setup: string; verify: string } }[] }
  return steps.filter(s => s.type === 'code').map(s => ({
    name: `${lesson}/${s.key}`,
    task: {
      language: 'git', starter: read(s.starter), solution: read(s.solution),
      check: { kind: 'git', setup: read(s.check.setup), verify: JSON.parse(read(s.check.verify)) as unknown[] },
    } satisfies Task,
  }))
})
const run = (task: Task, code: string) => runner.run({ mode: 'check', task, code })

describe('runner', () => {
  it('видит все задачи курса', () => { expect(tasks.length).toBeGreaterThanOrEqual(90) })
  it.each(tasks)('$name: эталон проходит, заготовка нет', async ({ task }) => {
    const solved = await run(task, task.solution)
    expect(solved.tests.filter(t => !t.passed)).toEqual([])
    expect(solved.passed).toBe(true)
    expect((await run(task, task.starter)).passed).toBe(false)
  })
  it('прерывает зависший запуск', async () => {
    vi.useFakeTimers()
    class Silent extends FakeWorker { override postMessage() { current = this; queueMicrotask(() => { this.onmessage?.({ data: { type: 'start' } }) }) } } // eslint-disable-line @typescript-eslint/no-this-alias
    vi.stubGlobal('Worker', Silent)
    const pending = run(tasks[0]!.task, 'echo')
    await vi.advanceTimersByTimeAsync(10_001)
    const report = await pending
    expect(report.problem?.kind).toBe('timeout')
    expect(current.terminated).toBe(true)
    vi.stubGlobal('Worker', FakeWorker)
  })
})

describe('терминал', () => {
  const setupOf = (t: Task) => t.check.kind === 'git' ? t.check.setup : ''

  it.each(tasks)('$name: ввод по одной команде даёт тот же вердикт', ({ task }) => {
    const shell = new Shell(setupOf(task), task.starter)
    shell.open()
    let log = task.starter, block = ''
    for (const line of task.solution.split('\n')) {
      block += block ? `\n${line}` : line
      if (!block.trim() || block.startsWith('#')) { block = ''; continue }
      const view = shell.exec(block)
      if (view.incomplete) continue
      expect(view.editor).toBeUndefined()
      log += `\n${view.log ?? ''}`
      block = ''
    }
    expect(block).toBe('')
    const verify = task.check.kind === 'git' ? task.check.verify : []
    expect(check(setupOf(task), log, verify as never).results.filter(r => !r.passed)).toEqual([])
  })

  it('редактор пишет в журнал равносильную команду', () => {
    const shell = new Shell('git init\necho a > f.txt', '')
    shell.open()
    const opened = shell.exec('nano f.txt')
    expect(opened.editor?.text).toBe('a\n')
    expect(opened.log).toBeUndefined()
    const command = editorCommand(opened.editor!.command, 'EOF\n$HOME\n')
    expect(shell.exec(command).log).toBe(command)
    expect(shell.exec('cat f.txt').entries[0]!.out[0]!.text).toBe('EOF\n$HOME\n')
  })
  it('незаконченную, ошибочную и пустую команду в журнал не пишет', () => {
    const shell = new Shell('git init', '')
    shell.open()
    for (const c of ['echo "a', 'echo a &&', 'echo a \\', 'cat <<EOF']) expect(shell.exec(c)).toMatchObject({ incomplete: true })
    expect(shell.exec('echo a )').log).toBeUndefined()
    expect(shell.exec('   ').log).toBeUndefined()
    expect(shell.exec('nano').editor).toBeUndefined()
  })
  it('панель репозитория не меняет хеши, повтор журнала даёт то же', () => {
    const live = new Shell('git init', '')
    live.open()
    live.exec('echo a > f && git add f')
    const shown = live.exec('git commit -m one').repo!.graph
    const replay = new Shell('git init', 'echo a > f && git add f\ngit commit -m one')
    expect(replay.open().repo!.graph).toBe(shown)
  })
  it('дополняет команды, ветки и файлы', () => {
    const shell = new Shell('git init\necho a > readme.md\ngit add . && git commit -m one\ngit branch feature', '')
    shell.open()
    expect(shell.complete('git comm').line).toBe('git commit ')
    expect(shell.complete('git switch fea').line).toBe('git switch feature ')
    expect(shell.complete('cat rea').line).toBe('cat readme.md ')
  })
})
