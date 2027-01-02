// Проверка задач по Git тем же симулятором, что работает в браузере.
import { GitTask, validateConditions } from '../../frontend/src/runners/git/sim/index.ts'

const text = r => r.chunks.map(c => c.text).join('').trim()
const first = s => s.split('\n')[0]

export async function check({ step, read, fail, warn }) {
  const starter = read(step.starter), solution = read(step.solution), c = step.check
  if (starter == null || solution == null) return
  if (!c) return fail('нет check')
  if (c.kind !== 'git') return fail(`check.kind=${c.kind} не подходит для git`)
  if (starter.trim() === solution.trim()) fail('starter совпадает с solution')
  if (!Array.isArray(step.hints)) fail('hints должен быть массивом')
  const setup = read(c.setup), verify = read(c.verify)
  if (setup == null || verify == null) return
  let conditions
  try { conditions = JSON.parse(verify) } catch (e) { return fail(`verify: ${e.message}`) }
  const problems = validateConditions(conditions)
  if (problems.length) { problems.forEach(p => fail(`verify, ${p}`)); return }

  const play = code => {
    const task = new GitTask(setup)
    const results = task.run(code)
    return { task, results, checks: task.check(conditions) }
  }
  const sol = play(solution)
  if (sol.task.setupErrors.length) { sol.task.setupErrors.forEach(e => fail(e)); return }
  for (const r of sol.results) {
    // 129 — симулятор не поддерживает параметр, 127 — нет такой команды, 2 — ошибка синтаксиса.
    if (r.code === 129 || r.code === 127 || r.editor || (r.code === 2 && /^sh: /.test(text(r)))) fail(`эталон, «${first(r.input)}»: ${text(r)}`)
    else if (r.code) warn(`эталон, «${first(r.input)}»: код ${r.code}. ${first(text(r))}`)
  }
  for (const t of sol.checks) if (!t.passed) fail(`эталон не прошёл «${t.name}»: ${t.message}`)
  const st = play(starter)
  for (const r of st.results) if (r.code) fail(`starter, «${first(r.input)}»: ${text(r)}`)
  if (st.checks.every(t => t.passed)) fail('starter уже проходит проверку')
}
