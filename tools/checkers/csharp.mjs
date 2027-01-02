// Проверка задач по C#. Компилятор и запуск общие с браузером: frontend/src/runners/csharp/core.
// SDK .NET 10: переменная DOTNET10 (папка SDK или файл dotnet), иначе dotnet из PATH.
import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createInterface } from 'node:readline'
import { fileURLToPath } from 'node:url'

const HERE = fileURLToPath(new URL('./csharp/', import.meta.url))
const CORE = fileURLToPath(new URL('../../frontend/src/runners/csharp/core/', import.meta.url))
const BUILDS = join(HERE, '.build')
const TIMEOUT = 10_000
const COMPILE_TIMEOUT = 60_000
const SLOW = 1_000
const OUTPUT_LIMIT = 512 * 1024

function findDotnet() {
  const custom = process.env.DOTNET10
  const exe = !custom ? 'dotnet' : existsSync(custom) && statSync(custom).isDirectory() ? join(custom, 'dotnet') : custom
  const env = { ...process.env, DOTNET_CLI_TELEMETRY_OPTOUT: '1', DOTNET_NOLOGO: '1', DOTNET_CLI_UI_LANGUAGE: 'en' }
  if (custom) env.DOTNET_ROOT = dirname(exe)
  const r = spawnSync(exe, ['--list-sdks'], { encoding: 'utf8', env })
  const versions = (r.stdout ?? '').split('\n').map(l => l.split(' ')[0]).filter(Boolean)
  if (!versions.some(v => parseInt(v) >= 10)) {
    throw new Error(`нужен .NET SDK 10 или новее (${exe}: ${versions.length ? 'найдены ' + versions.join(', ') : 'SDK не найден'}). Укажите папку SDK в переменной DOTNET10`)
  }
  return { exe, env }
}

/** Собирает проверяющую программу один раз на каждую версию исходников. */
function build({ exe, env }) {
  const hash = createHash('sha256')
  for (const dir of [HERE, CORE]) for (const f of readdirSync(dir).sort()) if (/\.(cs|csproj|props)$/.test(f)) hash.update(f).update(readFileSync(join(dir, f)))
  const out = join(BUILDS, hash.digest('hex').slice(0, 16))
  const dll = join(out, 'checker.dll')
  if (existsSync(dll)) return dll
  console.error('Собираю проверку C# (только при первом запуске)...')
  const work = `${out}.${process.pid}`
  mkdirSync(work, { recursive: true })
  const r = spawnSync(exe, ['build', join(HERE, 'checker.csproj'), '-c', 'Release', '--disable-build-servers', '-o', join(work, 'out'),
    `-p:BaseIntermediateOutputPath=${join(work, 'obj')}/`, '-v', 'q'], { encoding: 'utf8', env, cwd: HERE })
  if (r.status !== 0) { rmSync(work, { recursive: true, force: true }); throw new Error(`проверка C# не собралась:\n${r.stdout}${r.stderr}`) }
  // Другой процесс мог успеть раньше, тогда берём его сборку.
  try { renameSync(join(work, 'out'), out) } catch (e) { if (!existsSync(dll)) throw e }
  rmSync(work, { recursive: true, force: true })
  return dll
}

class Server {
  constructor({ exe, env }, dll) {
    this.child = spawn(exe, ['exec', dll], { env: { ...env, DOTNET_PROCESSOR_COUNT: '1', TZ: 'UTC' }, stdio: ['pipe', 'pipe', 'pipe'] })
    this.stderr = ''
    this.child.stderr.setEncoding('utf8').on('data', d => { this.stderr = (this.stderr + d).slice(-4000) })
    this.child.stdin.on('error', () => {})
    createInterface({ input: this.child.stdout }).on('line', l => this.onLine?.(JSON.parse(l)))
    this.child.on('error', e => { this.dead = true; this.onExit?.(String(e)) })
    this.child.on('close', code => { this.dead = true; this.onExit?.(`процесс завершился с кодом ${code}`) })
  }

  /** Отправляет задание и собирает ответы до сообщения типа last. */
  ask(job, last, timeout) {
    return new Promise(resolve => {
      const r = { stdout: '', stderr: '' }
      const started = Date.now()
      const finish = extra => {
        clearTimeout(timer)
        this.onLine = this.onExit = null
        resolve({ ...r, ms: Date.now() - started, ...extra })
      }
      const kill = problem => { this.dead = true; this.child.kill('SIGKILL'); finish({ problem }) }
      const timer = setTimeout(() => kill(`не завершилась за ${timeout / 1000} с`), timeout)
      this.onLine = m => {
        if (m.type === last) return finish(m)
        if (m.type !== 'out') return
        r[m.fd === 1 ? 'stdout' : 'stderr'] += m.text
        if (r.stdout.length + r.stderr.length > OUTPUT_LIMIT) kill(`вывод больше ${OUTPUT_LIMIT / 1024} КБ`)
      }
      this.onExit = why => finish({ problem: `${why}\n${this.stderr}` })
      if (this.dead) return this.onExit('процесс не запущен')
      this.child.stdin.write(JSON.stringify(job) + '\n')
    })
  }

  stop() { if (!this.dead) { this.dead = true; this.child.kill('SIGKILL') } }
}

let setup, server
process.on('exit', () => server?.stop())

/** Компилирует программу и возвращает функцию запуска. */
export async function compile(source, harness = null) {
  setup ??= (() => { try { const d = findDotnet(); return { d, dll: build(d) } } catch (e) { return { error: e.message } } })()
  if (setup.error) return { fatal: setup.error }
  const load = async () => {
    if (!server || server.dead) server = new Server(setup.d, setup.dll)
    return server.ask({ source, harness }, 'compiled', COMPILE_TIMEOUT)
  }
  const c = await load()
  if (c.problem) return { fatal: `компилятор C#: ${c.problem}` }
  if (!c.ok) return { errors: c.errors }
  const mine = server
  let current = mine
  return {
    async run(stdin = '') {
      if (current.dead) { await load(); current = server }
      const r = await current.ask({ stdin }, 'done', TIMEOUT)
      return { status: r.code ?? null, stdout: r.stdout, stderr: r.stderr, problem: r.problem, ms: r.ms }
    },
  }
}

const died = r => r.problem ?? (r.status !== 0 ? `код завершения ${r.status}\n${r.stderr}` : null)

export async function check({ step, read, fail, warn, norm, harnessVerdict }) {
  const starter = read(step.starter), solution = read(step.solution), c = step.check
  if (starter == null || solution == null) return
  if (!c) return fail('нет check')
  if (starter.trim() === solution.trim()) fail('starter совпадает с solution')
  if (!Array.isArray(step.hints)) fail('hints должен быть массивом')
  if (!['stdout', 'harness'].includes(c.kind)) return fail(`check.kind=${c.kind} не подходит для csharp`)
  const harness = c.kind === 'harness' ? read(c.file) : null
  if (c.kind === 'harness' && harness == null) return
  if (!harness && (!Array.isArray(c.tests) || !c.tests.length)) return fail('нет tests')

  const tests = harness ? [{ name: 'проверка', stdin: '', expected: '' }] : c.tests
  for (const t of tests) if (typeof t.name !== 'string' || typeof t.expected !== 'string') return fail('у теста нужны name и expected')
  const verdict = (r, t) => died(r) ?? (harness ? harnessVerdict(r)
    : norm(r.stdout) === norm(t.expected) ? null : `получено ${JSON.stringify(r.stdout)}, ожидалось ${JSON.stringify(t.expected)}`)

  const good = await compile(solution, harness)
  if (good.fatal) return fail(good.fatal)
  if (good.errors) fail(`эталон не компилируется:\n${good.errors}`)
  else for (const t of tests) {
    const r = await good.run(t.stdin), bad = verdict(r, t)
    if (bad) fail(harness ? `эталон не прошёл: ${bad}` : `«${t.name}»: эталон: ${bad}`)
    if (r.ms > SLOW) warn(`эталон работает ${(r.ms / 1000).toFixed(1)} с, в браузере будет намного дольше`)
  }

  const start = await compile(starter, harness)
  if (start.fatal) return fail(start.fatal)
  if (start.errors) return
  for (const t of tests) if (verdict(await start.run(t.stdin), t) !== null) return
  fail('starter уже проходит проверку')
}
