// Проверка задач по React тем же компилятором и теми же помощниками, что в браузере.
import { existsSync } from 'node:fs'
import { Worker } from 'node:worker_threads'

const react = new URL('../../frontend/src/runners/react/', import.meta.url)
if (!existsSync(new URL('../../../node_modules/sucrase', react))) throw new Error('сначала выполните npm ci в frontend')
const { buildScript, compile, mapMarks, mapStack } = await import(new URL('compile.ts', react))

const TIMEOUT = 10_000

function execute(script) {
  return new Promise(resolve => {
    const r = { status: null, stdout: '', stderr: '' }
    const worker = new Worker(new URL('./react-worker.mjs', import.meta.url), { workerData: script, env: { NODE_ENV: 'development' } })
    const end = status => { clearTimeout(timer); r.status = status; worker.terminate(); resolve(r) }
    let timer = setTimeout(() => { r.stderr += 'среда не запустилась'; end(1) }, 30_000)
    worker.on('message', m => {
      if (m.type === 'out') r[m.fd === 1 ? 'stdout' : 'stderr'] += m.text
      else if (m.type === 'done') end(m.exitCode)
      else if (m.type === 'start') {
        clearTimeout(timer)
        timer = setTimeout(() => { r.stderr += `не завершилось за ${TIMEOUT / 1000} секунд`; end(1) }, TIMEOUT)
      }
    })
    worker.on('error', e => { r.stderr += `${e.name}: ${e.message}`; end(1) })
  })
}

/** Результат с номерами строк ученика. compileError: код не собрался. */
export async function run(code, test) {
  const main = compile(code)
  if ('error' in main) return { compileError: `${main.line ? `строка ${main.line}: ` : ''}${main.error}` }
  let harness
  if (test !== undefined) {
    const t = compile(test)
    if ('error' in t) return { testError: `${t.line ? `строка ${t.line}: ` : ''}${t.error}` }
    harness = t.js
  }
  const r = await execute(buildScript('', main.js, harness))
  const lines = code.split('\n').length
  return { ...r, stdout: mapMarks(r.stdout, lines), stderr: mapStack(r.stderr, lines).text.trim() }
}

export async function check({ step, read, fail, warn, harnessVerdict }) {
  const starter = read(step.starter), solution = read(step.solution), c = step.check
  if (starter == null || solution == null) return
  if (!c) return fail('нет check')
  if (c.kind !== 'harness') return fail(`check.kind=${c.kind} не подходит для react`)
  if (starter.trim() === solution.trim()) fail('starter совпадает с solution')
  if (!Array.isArray(step.hints)) fail('hints должен быть массивом')
  const test = read(c.file)
  if (test == null) return
  if (/(^|[^.\w]|(?<!await )\b)test\(/.test(test.replace(/await\s+test\(/g, ''))) warn('перед test() нужен await')

  const verdict = r => r.compileError ?? harnessVerdict(r)
  const sol = await run(solution, test)
  if (sol.testError) return fail(`тест не компилируется: ${sol.testError}`)
  const e = verdict(sol)
  if (e !== null) fail(`эталон не прошёл: ${e}`)
  // Предупреждения React: пропущенный key, неуправляемое поле, обновление вне act.
  for (const m of new Set(sol.stdout?.match(/^(Each child in a list|Warning: |A component is changing|An update to|You provided a).*$/gm))) warn(`эталон: ${m}`)
  const st = await run(starter, test)
  if (st.compileError) warn(`starter не компилируется: ${st.compileError}`)
  else if (verdict(st) === null) fail('starter уже проходит проверку')
  // Просмотр строится из solution: он должен работать без props.
  const view = await run(solution)
  if (view.status !== 0) fail(`просмотр эталона падает (нужен export function Preview?): ${view.stderr}`)
}
