#!/usr/bin/env node
// Проверяет формат курсов и прогоняет эталонные решения.
// node tools/validate-content.mjs [папка-курса] [lesson-slug]
import { readFileSync, existsSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname, resolve, sep } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { DatabaseSync } from 'node:sqlite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content')
const [onlyCourse, onlyLesson] = process.argv.slice(2)
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const GO_PKGS = new Set('fmt strings strconv errors sort math math/rand os bufio bytes time sync sync/atomic context unicode unicode/utf8 slices maps cmp encoding/json regexp io testing reflect container/heap container/list'.split(' '))
let errors = 0, warnings = 0
const count = { lessons: 0, theory: 0, quiz: 0, code: 0 }
const fail = (w, m) => {
  errors++; console.error(`ОШИБКА ${w}: ${m}`)
  // В отчёте GitHub Actions видны только такие строки.
  if (process.env.GITHUB_ACTIONS && errors <= 5) console.log(`::error::${`${w}: ${m}`.slice(0, 3000).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A')}`)
}
const warn = (w, m) => { warnings++; console.warn(`внимание ${w}: ${m}`) }
const norm = s => s.replace(/\r\n/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '')
const tmp = mkdtempSync(join(tmpdir(), 'stackstep-'))
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }))

const JS_PRELUDE = `
const { isDeepStrictEqual: __eq, inspect: __ins } = require('node:util');
const assert = (c, m) => { if (!c) throw new Error(m || 'условие не выполнено') };
const assertEqual = (a, e, m) => { if (!__eq(a, e)) throw new Error((m ? m + ': ' : '') + 'получено ' + __ins(a) + ', ожидалось ' + __ins(e)) };
const test = async (n, f) => { try { await f(); console.log('##PASS ' + n) } catch (e) { console.log('##FAIL ' + n + ': ' + (e && e.message || e)) } };
`
let seq = 0
function runJS(code, harness) {
  const f = join(tmp, `t${seq++}.cjs`)
  writeFileSync(f, `${harness == null ? '' : JS_PRELUDE}(async () => {\n${code}\n${harness ?? ''}\n})().catch(e => { console.error(e); process.exit(1) })`)
  return spawnSync(process.execPath, [f], { encoding: 'utf8', timeout: 10000 })
}
function buildGo(files) {
  const names = files.map(c => { const f = join(tmp, `t${seq++}.go`); writeFileSync(f, c); return f })
  const out = join(tmp, `bin${seq++}`)
  const r = spawnSync('go', ['build', '-o', out, ...names], { encoding: 'utf8', cwd: tmp, env: { ...process.env, GO111MODULE: 'off' } })
  return r.status === 0 ? { out } : { err: r.stderr || String(r.error) }
}
function harnessVerdict(r) {
  if (r.error || r.status !== 0) return `код завершения ${r.status} ${r.error ?? ''} ${r.stderr}`
  const lines = r.stdout.split('\n')
  const bad = lines.filter(l => l.startsWith('##FAIL '))
  if (bad.length) return bad.join('; ')
  return lines.some(l => l.startsWith('##PASS ')) ? null : 'нет ни одной строки ##PASS'
}
// Делит SQL на операторы с учётом строк, комментариев и тел триггеров.
function splitSQL(sql) {
  const out = []; let cur = '', depth = 0
  const isTrigger = () => /^\s*CREATE\s+(TEMP(ORARY)?\s+)?TRIGGER\b/i.test(cur)
  const re = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"(?:[^"]|"")*"|`[^`]*`|\[[^\]]*\]|\w+|[\s\S]/g
  for (const [t] of sql.matchAll(re)) {
    if (/^(--|\/\*)/.test(t)) { cur += ' '; continue }
    if (isTrigger()) { if (/^(begin|case)$/i.test(t)) depth++; else if (/^end$/i.test(t)) depth-- }
    if (t === ';' && depth <= 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; depth = 0 } else cur += t
  }
  if (cur.trim()) out.push(cur.trim())
  return out
}
function runSQL(setup, sql, verify) {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec('PRAGMA foreign_keys=ON'); db.exec(setup)
    let res = null
    const go = q => { for (const s of splitSQL(q)) { const st = db.prepare(s); const cols = st.columns().length; if (cols) { st.setReturnArrays(true); res = { cols, rows: st.all() } } else st.run() } }
    go(sql)
    if (verify) { res = null; go(verify) }
    return res
  } finally { db.close() }
}
function sameResult(a, b, ordered) {
  if (!a || !b) return false
  if (a.cols !== b.cols || a.rows.length !== b.rows.length) return false
  const k = r => JSON.stringify(r.map(v => typeof v === 'number' ? Math.round(v * 1e6) / 1e6 : v))
  const x = a.rows.map(k), y = b.rows.map(k)
  if (!ordered) { x.sort(); y.sort() }
  return x.every((v, i) => v === y[i])
}

// Остальные языки: tools/checkers/<language>.mjs, export async function check(ctx).
const LANGS = ['go', 'js', 'sql', 'git', 'python', 'react', 'csharp']
async function checkExternal(w, lang, s, read) {
  const f = join(dirname(fileURLToPath(import.meta.url)), 'checkers', `${lang}.mjs`)
  if (!existsSync(f)) return fail(w, `проверка ${lang} ещё не готова (${f})`)
  const mod = await import(pathToFileURL(f).href)
  await mod.check({ w, step: s, read, fail: m => fail(w, m), warn: m => warn(w, m), norm, tmp, harnessVerdict })
}

async function checkCode(w, lang, s, read) {
  if (!['go', 'js', 'sql'].includes(lang)) return checkExternal(w, lang, s, read)
  const starter = read(s.starter), solution = read(s.solution), c = s.check
  if (starter == null || solution == null) return
  if (!c) return fail(w, 'нет check')
  if (starter.trim() === solution.trim()) fail(w, 'starter совпадает с solution')
  if (!Array.isArray(s.hints)) fail(w, 'hints должен быть массивом')
  const kinds = lang === 'sql' ? ['sql'] : ['stdout', 'harness']
  if (!kinds.includes(c.kind)) return fail(w, `check.kind=${c.kind} не подходит для ${lang}`)
  if (lang === 'sql') {
    const setup = read(c.setup); if (setup == null) return
    let want
    try { want = runSQL(setup, solution, c.verify) } catch (e) { return fail(w, `эталон: ${e.message}`) }
    if (!want) return fail(w, 'эталон не вернул результат')
    if (!want.rows.length) warn(w, 'эталон вернул 0 строк')
    try { if (sameResult(runSQL(setup, starter, c.verify), want, c.ordered)) fail(w, 'starter уже проходит проверку') } catch {}
    return
  }
  if (lang === 'go') for (const src of [starter, solution, c.kind === 'harness' ? read(c.file) ?? '' : '']) {
    const imp = [...src.matchAll(/^import\s+(?:\w+\s+)?"([^"]+)"/gm), ...[...src.matchAll(/^import\s*\(([\s\S]*?)\)/gm)].flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)])].map(m => m[1])
    for (const p of imp) if (!GO_PKGS.has(p)) fail(w, `пакет ${p} недоступен в браузере`)
  }
  if (c.kind === 'harness') {
    const h = read(c.file); if (h == null) return
    const run = code => {
      if (lang === 'js') return harnessVerdict(runJS(code, h))
      const b = buildGo([code, h]); return b.err ?? harnessVerdict(spawnSync(b.out, { encoding: 'utf8', timeout: 10000 }))
    }
    const e = run(solution); if (e) fail(w, `эталон не прошёл: ${e}`)
    if (run(starter) === null) fail(w, 'starter уже проходит проверку')
    return
  }
  if (!Array.isArray(c.tests) || !c.tests.length) return fail(w, 'нет tests')
  const runner = code => {
    if (lang === 'js') return () => runJS(code)
    const b = buildGo([code]); return b.err ? () => ({ status: 1, stderr: b.err, stdout: '' }) : t => spawnSync(b.out, { encoding: 'utf8', input: t.stdin ?? '', timeout: 10000 })
  }
  const sol = runner(solution), st = runner(starter)
  let starterOK = true
  for (const t of c.tests) {
    if (typeof t.name !== 'string' || typeof t.expected !== 'string') { fail(w, 'у теста нужны name и expected'); continue }
    const r = sol(t)
    if (r.status !== 0) fail(w, `«${t.name}»: эталон упал: ${r.stderr}`)
    else if (norm(r.stdout) !== norm(t.expected)) fail(w, `«${t.name}»: получено ${JSON.stringify(r.stdout)}, ожидалось ${JSON.stringify(t.expected)}`)
    const q = st(t); if (q.status !== 0 || norm(q.stdout) !== norm(t.expected)) starterOK = false
  }
  if (starterOK) fail(w, 'starter уже проходит проверку')
}

function readJSON(f) { try { return JSON.parse(readFileSync(f, 'utf8')) } catch (e) { fail(f, e.message); return null } }

for (const dir of readdirSync(root).filter(d => existsSync(join(root, d, 'course.json')) && (!onlyCourse || d === onlyCourse))) {
  const base = join(root, dir), course = readJSON(join(base, 'course.json')); if (!course) continue
  for (const k of ['slug', 'title', 'description', 'language', 'level']) if (!course[k]) fail(dir, `нет ${k}`)
  if (!LANGS.includes(course.language)) fail(dir, 'неизвестный language')
  const seen = new Set()
  for (const m of course.modules ?? []) {
    if (!SLUG.test(m.slug) || !m.title || !m.lessons?.length) fail(dir, `модуль ${m.slug} заполнен неверно`)
    for (const slug of m.lessons ?? []) {
      if (!SLUG.test(slug) || seen.has(slug)) fail(dir, `плохой или повторный урок ${slug}`)
      seen.add(slug)
      if (onlyLesson && slug !== onlyLesson) continue
      const ld = join(base, 'lessons', slug), w0 = `${dir}/${slug}`
      if (!existsSync(join(ld, 'lesson.json'))) { fail(w0, 'нет lesson.json'); continue }
      const l = readJSON(join(ld, 'lesson.json')); if (!l) continue
      count.lessons++
      if (!l.title || !l.summary || !(l.minutes > 0) || !l.steps?.length) fail(w0, 'нужны title, summary, minutes, steps')
      if (l.minutes > 10) fail(w0, `minutes=${l.minutes}, максимум 10: разбейте урок`)
      if (l.steps?.length > 6) fail(w0, `${l.steps.length} шагов, максимум 6: разбейте урок`)
      const keys = new Set()
      for (const s of l.steps ?? []) {
        const w = `${w0}/${s.key}`
        const read = f => {
          if (!f) { fail(w, 'не указан файл'); return null }
          const p = resolve(ld, f)
          if (!p.startsWith(base + sep) || !existsSync(p)) { fail(w, `нет файла ${f}`); return null }
          return readFileSync(p, 'utf8')
        }
        if (!SLUG.test(s.key ?? '') || keys.has(s.key)) fail(w, 'плохой или повторный key')
        keys.add(s.key)
        if (!s.title) fail(w, 'нет title')
        if (s.type in count) count[s.type]++
        if (s.type === 'theory' || s.type === 'code') {
          const md = read(s.file)
          if (md != null) {
            if (!md.trim()) fail(w, 'пустой текст')
            const words = md.replace(/```[\s\S]*?```/g, '').split(/\s+/).filter(x => /[\p{L}\p{N}]/u.test(x)).length
            if (words > 250) fail(w, `${words} слов без учёта кода, максимум 250: разбейте шаг или урок`)
            if (/^# /m.test(md.replace(/```[\s\S]*?```/g, ''))) fail(w, 'заголовок первого уровня в тексте')
          }
        }
        if (s.type === 'quiz') {
          const ok = (s.options ?? []).filter(o => o.correct).length
          if (!s.question || (s.options ?? []).length < 2) fail(w, 'нужны question и от двух вариантов')
          if (!ok || (!s.multiple && ok !== 1)) fail(w, 'неверное число правильных ответов')
          for (const o of s.options ?? []) if (!o.text || !o.explanation) fail(w, 'у варианта нужны text и explanation')
        } else if (s.type === 'code') await checkCode(w, course.language, s, read)
        else if (s.type !== 'theory') fail(w, `неизвестный тип ${s.type}`)
      }
    }
  }
}
console.log(`Уроков: ${count.lessons}, теория: ${count.theory}, квизы: ${count.quiz}, задачи: ${count.code}. Ошибок: ${errors}, предупреждений: ${warnings}`)
process.exit(errors || !count.lessons ? 1 : 0)
