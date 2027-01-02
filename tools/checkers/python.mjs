// Проверка задач по Python. Программу выполняет тот же driver.py, что и в браузере.
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const DRIVER = fileURLToPath(new URL('../../frontend/src/runners/python/driver.py', import.meta.url))
const PYTHON = process.env.PYTHON ?? 'python3'
const TIMEOUT = 10_000
const SLOW = 2_000
const OUTPUT_LIMIT = 512 * 1024
// Порядок элементов множества зависит от этого числа, в браузере оно случайное.
const SEEDS = ['1', '2']

const BOOT = `
import json, os, sys
with open(sys.argv[1], encoding='utf-8') as f: job = json.load(f)
with open(sys.argv[2], encoding='utf-8') as f: source = f.read()
ns = {'__name__': 'stackstep_driver'}
exec(compile(source, 'driver.py', 'exec'), ns)
if 'scan' in job:
    print(json.dumps([ns['scan'](s) for s in job['scan']]))
else:
    os._exit(ns['run'](job['source'], job['harness'], job['stdin']))
`

function python(tmp, job, seed = '1') {
  const dir = mkdtempSync(join(tmp, 'py-'))
  const cwd = join(dir, 'work'), file = join(dir, 'job.json')
  mkdirSync(cwd)
  writeFileSync(file, JSON.stringify(job))
  const started = Date.now()
  const r = spawnSync(PYTHON, ['-s', '-P', '-B', '-X', 'utf8', '-c', BOOT, file, DRIVER], {
    encoding: 'utf8', cwd, timeout: TIMEOUT, killSignal: 'SIGKILL', maxBuffer: OUTPUT_LIMIT,
    env: { PATH: process.env.PATH, HOME: cwd, PYTHONHASHSEED: seed },
  })
  r.ms = Date.now() - started
  rmSync(dir, { recursive: true, force: true })
  return r
}

let version
function pythonProblem() {
  if (version === undefined) {
    const r = spawnSync(PYTHON, ['-c', 'import sys; print("%d.%d" % sys.version_info[:2])'], { encoding: 'utf8' })
    version = r.status === 0 ? r.stdout.trim() : ''
  }
  return version === '3.13' ? null : `нужен Python 3.13, как в браузере, найден ${version || 'никакой'} (путь можно задать в переменной PYTHON)`
}

const died = r => {
  if (r.error?.code === 'ETIMEDOUT') return `не завершилась за ${TIMEOUT / 1000} с`
  if (r.error?.code === 'ENOBUFS') return `вывод больше ${OUTPUT_LIMIT / 1024} КБ`
  return r.error || r.status !== 0 ? `код завершения ${r.status} ${r.error ?? ''}\n${r.stderr}` : null
}

export async function check({ w, step, read, fail, warn, norm, tmp, harnessVerdict }) {
  const problem = pythonProblem()
  if (problem) return fail(problem)

  const starter = read(step.starter), solution = read(step.solution), c = step.check
  if (starter == null || solution == null) return
  if (!c) return fail('нет check')
  if (starter.trim() === solution.trim()) fail('starter совпадает с solution')
  if (!Array.isArray(step.hints)) fail('hints должен быть массивом')
  if (!['stdout', 'harness'].includes(c.kind)) return fail(`check.kind=${c.kind} не подходит для python`)

  const harness = c.kind === 'harness' ? read(c.file) : null
  if (c.kind === 'harness' && harness == null) return
  const scanned = python(tmp, { scan: [starter, solution, harness ?? ''] })
  if (scanned.status !== 0) return fail(`driver.py не запустился: ${scanned.stderr}`)
  JSON.parse(scanned.stdout).forEach((names, i) => {
    for (const n of names) fail(`${['starter', 'solution', 'файл проверки'][i]}: модуль ${n} недоступен в браузере`)
  })

  const slow = r => { if (r.ms > SLOW) warn(`эталон работает ${(r.ms / 1000).toFixed(1)} с, в браузере будет в несколько раз дольше`) }

  if (harness != null) {
    const verdict = (code, seed) => {
      const r = python(tmp, { source: code, harness, stdin: '' }, seed)
      return { r, bad: died(r) ?? harnessVerdict(r) }
    }
    for (const seed of SEEDS) {
      const { r, bad } = verdict(solution, seed)
      slow(r)
      if (bad) { fail(`эталон не прошёл: ${bad}`); break }
    }
    if (verdict(starter).bad === null) fail('starter уже проходит проверку')
    return
  }

  if (!Array.isArray(c.tests) || !c.tests.length) return fail('нет tests')
  let starterOK = true
  for (const t of c.tests) {
    if (typeof t.name !== 'string' || typeof t.expected !== 'string') { fail('у теста нужны name и expected'); starterOK = false; continue }
    const run = (code, seed) => python(tmp, { source: code, harness: null, stdin: t.stdin ?? '' }, seed)
    for (const seed of SEEDS) {
      const r = run(solution, seed), bad = died(r)
      slow(r)
      if (bad) { fail(`«${t.name}»: эталон упал: ${bad}`); break }
      if (norm(r.stdout) !== norm(t.expected)) {
        fail(`«${t.name}»: получено ${JSON.stringify(r.stdout)}, ожидалось ${JSON.stringify(t.expected)}`)
        break
      }
    }
    if (starterOK) {
      const r = run(starter)
      if (died(r) || norm(r.stdout) !== norm(t.expected)) starterOK = false
    }
  }
  if (starterOK) fail('starter уже проходит проверку')
}
