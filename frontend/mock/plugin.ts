// Имитация API для разработки и проверки сборки: vite --mode mock. В продакшен-бандл не попадает.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Connect, Plugin } from 'vite'

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any

const CONTENT = process.env.CONTENT_DIR ?? fileURLToPath(new URL('../../content', import.meta.url))
const FIXTURES = fileURLToPath(new URL('./content', import.meta.url))

// Те же политики, что в backend/internal/httpapi/middleware.go.
const CSP = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; worker-src 'self' blob:; connect-src 'self'; img-src 'self' data:; font-src 'self' data:; frame-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
const SANDBOX_CSP = "sandbox allow-scripts; default-src 'none'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src data: blob:; font-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'self'"

function loadCourse(dir: string): Any {
  const c = JSON.parse(readFileSync(join(dir, 'course.json'), 'utf8'))
  const modules = c.modules.map((m: Any) => ({
    id: nextId(), slug: m.slug, title: m.title,
    lessons: m.lessons.filter((s: string) => existsSync(join(dir, 'lessons', s, 'lesson.json'))).flatMap((slug: string) => {
      try {
        const base = join(dir, 'lessons', slug)
        const l = JSON.parse(readFileSync(join(base, 'lesson.json'), 'utf8'))
        const read = (f: string) => readFileSync(resolve(base, f), 'utf8')
        const steps = l.steps.map((s: Any) => {
          const head = { key: s.key, type: s.type, title: s.title }
          if (s.type === 'theory') return { ...head, data: { markdown: read(s.file) } }
          if (s.type === 'quiz') return { ...head, data: { question: s.question, multiple: !!s.multiple, options: s.options } }
          const k = { ...s.check }
          if (k.file) { k.code = read(k.file); delete k.file }
          if (k.setup) k.setup = read(k.setup)
          if (k.kind === 'git' && typeof k.verify === 'string') k.verify = JSON.parse(read(k.verify))
          return { ...head, data: { statement: read(s.file), language: c.language, starter: read(s.starter), solution: read(s.solution), hints: s.hints ?? [], check: k } }
        })
        return [{ id: nextId(), slug, title: l.title, summary: l.summary, minutes: l.minutes, steps }]
      } catch (e) { console.warn(`[mock] пропущен ${slug}: ${(e as Error).message}`); return [] }
    }),
  })).filter((m: Any) => m.lessons.length)
  return { id: nextId(), slug: c.slug, title: c.title, description: c.description, language: c.language, level: c.level, published: true, edited: false, modules }
}

let id = 0
const nextId = () => ++id
const load = (root: string): Any[] => existsSync(root)
  ? readdirSync(root).filter(d => existsSync(join(root, d, 'course.json'))).flatMap(d => { try { return [loadCourse(join(root, d))] } catch (e) { console.warn(`[mock] ${d}: ${(e as Error).message}`); return [] } })
  : []

const ASSISTANT_ANSWER = `Представьте **переменную** как коробку с подписью: в неё можно положить значение и достать обратно.

\`\`\`js
const message = 'очень длинная строка, чтобы проверить, как блок кода прокручивается в узкой панели помощника'
console.log(message)
\`\`\`

- Сначала прочитайте условие ещё раз.
- Потом проверьте один шаг, а не всё сразу.

Ссылка из ответа видна как текст: [документация](https://example.test).`

export function createMock() {
  const order = ['go', 'js', 'sql', 'git', 'python', 'react', 'csharp']
  const found = load(CONTENT)
  const courses: Any[] = [...found, ...load(FIXTURES).filter(c => !found.some(f => f.slug === c.slug))]
    .sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
  const users: Any[] = [{ id: nextId(), email: 'admin@example.test', name: 'Админ', role: 'admin', password: 'mock-admin-1', createdAt: new Date().toISOString() }]
  const sessions = new Map<string, Any>()
  const resets = new Map<string, Any>()
  const progress = new Map<string, Any>()

  const steps = (c: Any) => c.modules.flatMap((m: Any) => m.lessons.flatMap((l: Any) => l.steps))
  const summary = (c: Any) => ({
    slug: c.slug, title: c.title, description: c.description, language: c.language, level: c.level,
    lessonCount: c.modules.reduce((n: number, m: Any) => n + m.lessons.length, 0), stepCount: steps(c).length,
  })
  const admin = (c: Any) => ({ id: c.id, ...summary(c), published: c.published, edited: c.edited })
  const row = (l: Any) => ({ id: l.id, slug: l.slug, title: l.title, summary: l.summary, minutes: l.minutes, stepCount: l.steps.length })
  const mine = (u: Any) => [...progress.entries()].filter(([k]) => k.startsWith(`${u.id}|`)).map(([, v]) => v)
  const pub = (u: Any) => ({ id: u.id, email: u.email, name: u.name, role: u.role })
  const findLesson = (lid: number) => {
    for (const c of courses) for (const m of c.modules) for (const l of m.lessons) if (l.id === lid) return { c, m, l }
    throw new Fail(404, 'not_found', 'Урок не найден')
  }
  const findModule = (mid: number) => {
    for (const c of courses) for (const m of c.modules) if (m.id === mid) return { c, m }
    throw new Fail(404, 'not_found', 'Модуль не найден')
  }
  const findCourse = (cid: number) => courses.find(c => c.id === cid) ?? fail(404, 'not_found', 'Курс не найден')
  const reorder = (list: Any[], ids: number[]) => { list.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)) }
  const lessonOut = (c: Any, m: Any, l: Any) => ({ id: l.id, moduleId: m.id, courseId: c.id, slug: l.slug, title: l.title, summary: l.summary, minutes: l.minutes, language: c.language, steps: l.steps })

  async function handle(req: IncomingMessage, res: ServerResponse): Promise<Any> {
    const url = new URL(req.url!, 'http://x')
    const parts = url.pathname.split('/').filter(Boolean).slice(1).map(decodeURIComponent)
    const method = req.method!
    let raw = ''
    for await (const chunk of req) raw += chunk
    const body = raw ? JSON.parse(raw) : {}
    const sid = /sid=([^;]+)/.exec(req.headers.cookie ?? '')?.[1] ?? ''
    const user = sessions.get(sid)
    const login = (u: Any) => {
      const s = Math.random().toString(36).slice(2)
      sessions.set(s, u)
      res.setHeader('Set-Cookie', `sid=${s}; Path=/; HttpOnly; SameSite=Lax`)
      return { user: pub(u) }
    }
    const [a, b, c, d, e] = parts
    const route = `${method} ${a}`

    if (route === 'GET health') return { status: 'ok' }
    if (a === 'me') {
      if (method === 'GET' && !b) return { user: user ? pub(user) : null }
      if (!user) return fail(401, 'unauthorized', 'Нужно войти')
      if (b === 'export') {
        res.setHeader('Content-Disposition', 'attachment; filename="stackstep-data.json"')
        res.setHeader('Cache-Control', 'no-store')
        return { email: user.email, name: user.name, createdAt: user.createdAt, progress: mine(user) }
      }
      if (body.password !== user.password) return fail(403, 'wrong_password', 'Неверный пароль')
      if (user.role === 'admin' && users.filter(u => u.role === 'admin').length < 2) return fail(409, 'last_admin', 'Это единственный администратор сайта, поэтому удалить аккаунт нельзя.')
      users.splice(users.indexOf(user), 1)
      for (const [k, v] of sessions) if (v === user) sessions.delete(k)
      for (const k of progress.keys()) if (k.startsWith(`${user.id}|`)) progress.delete(k)
      res.setHeader('Set-Cookie', 'sid=; Path=/; Max-Age=0')
      return
    }
    if (route === 'POST client-errors') return
    if (route === 'GET assistant') return { enabled: true, provider: 'пробный режим' }
    if (route === 'POST assistant') {
      await new Promise(r => setTimeout(r, 600))
      if (String(body.question).toLowerCase().includes('ошибка')) return fail(503, 'assistant_busy', 'Помощник сейчас занят. Попробуйте через несколько минут.')
      return { answer: ASSISTANT_ANSWER }
    }
    if (a === 'auth') {
      if (b === 'login') {
        const u = users.find(x => x.email === String(body.email).toLowerCase() && x.password === body.password)
        return u ? login(u) : fail(401, 'invalid_credentials', 'Неверный email или пароль')
      }
      if (b === 'register') {
        const email = String(body.email).toLowerCase()
        if (users.some(x => x.email === email)) return fail(409, 'email_taken', 'Этот email уже зарегистрирован')
        const u = { id: nextId(), email, name: body.name, password: body.password, role: 'student', createdAt: new Date().toISOString() }
        users.push(u)
        return login(u)
      }
      if (b === 'logout') { sessions.delete(sid); res.setHeader('Set-Cookie', 'sid=; Path=/; Max-Age=0'); return }
      if (b === 'reset') {
        const u = resets.get(body.token)
        if (!u) return fail(400, 'invalid_token', 'Ссылка недействительна или устарела')
        resets.delete(body.token)
        u.password = body.password
        for (const [k, v] of sessions) if (v === u) sessions.delete(k)
        return
      }
    }
    if (route === 'GET courses') {
      if (!b) return { courses: courses.filter(x => x.published).map(summary) }
      const course = courses.find(x => x.slug === b && x.published) ?? fail(404, 'not_found', 'Курс не найден')
      if (!c) {
        return { course: { ...summary(course), modules: course.modules.map((m: Any) => ({ slug: m.slug, title: m.title, lessons: m.lessons.map((l: Any) => ({ slug: l.slug, title: l.title, summary: l.summary, minutes: l.minutes, steps: l.steps.map((s: Any) => ({ key: s.key, type: s.type, title: s.title })) })) })) } }
      }
      const flat = course.modules.flatMap((m: Any) => m.lessons.map((l: Any) => ({ m, l })))
      const i = flat.findIndex((x: Any) => x.l.slug === d)
      if (i < 0) return fail(404, 'not_found', 'Урок не найден')
      const { m, l } = flat[i]
      const link = (x: Any) => x ? { slug: x.l.slug, title: x.l.title } : null
      return {
        course: { slug: course.slug, title: course.title, language: course.language }, module: { slug: m.slug, title: m.title },
        lesson: { slug: l.slug, title: l.title, summary: l.summary, minutes: l.minutes, steps: l.steps }, prev: link(flat[i - 1]), next: link(flat[i + 1]),
      }
    }
    if (a === 'progress') {
      if (!user) return fail(401, 'unauthorized', 'Нужно войти')
      const put = (course: string, lesson: string, step: string, v: Any, at: string) => {
        const k = `${user.id}|${course}/${lesson}/${step}`
        const old = progress.get(k)
        const newer = !old || at >= old.updatedAt
        const item = { course, lesson, step, completed: !!(old?.completed || v.completed), code: newer && v.code != null ? v.code : old?.code ?? null, updatedAt: newer ? at : old.updatedAt }
        progress.set(k, item)
        return item
      }
      if (method === 'GET') return { items: mine(user) }
      if (b === 'merge') {
        for (const x of body.items) put(x.course, x.lesson, x.step, x, x.updatedAt)
        return { items: mine(user) }
      }
      return { item: put(b!, c!, d!, body, new Date().toISOString()) }
    }
    if (a === 'admin') {
      if (!user) return fail(401, 'unauthorized', 'Нужно войти')
      if (user.role !== 'admin') return fail(403, 'forbidden', 'Недостаточно прав')
      if (b === 'stats') {
        const done = [...progress.entries()].filter(([, v]) => v.completed)
        return {
          users: users.length, activeUsers7d: new Set([...progress.keys()].map(k => k.split('|')[0])).size, completedSteps: done.length,
          courses: courses.map(x => { const own = done.filter(([, v]) => v.course === x.slug); return { slug: x.slug, title: x.title, learners: new Set(own.map(([k]) => k.split('|')[0])).size, completedSteps: own.length } }),
        }
      }
      if (b === 'users') {
        if (method === 'POST') {
          const token = Math.random().toString(36).slice(2)
          resets.set(token, users.find(u => u.id === Number(c)))
          return { path: `/reset?token=${token}`, expiresAt: new Date(Date.now() + 864e5).toISOString() }
        }
        const q = (url.searchParams.get('q') ?? '').toLowerCase()
        const list = users.filter(u => `${u.email} ${u.name}`.toLowerCase().includes(q))
        const offset = Number(url.searchParams.get('offset') ?? 0), limit = Number(url.searchParams.get('limit') ?? 50)
        return { users: list.slice(offset, offset + limit).map(u => ({ ...pub(u), createdAt: u.createdAt, completedSteps: mine(u).filter(p => p.completed).length })), total: list.length }
      }
      if (b === 'courses') {
        if (c === 'order') { reorder(courses, body.ids); return }
        if (!c) {
          if (method === 'GET') return { courses: courses.map(admin) }
          if (courses.some(x => x.slug === body.slug)) return fail(409, 'slug_taken', 'Курс с таким адресом уже есть')
          const n = { id: nextId(), ...body, published: false, edited: true, modules: [] }
          courses.push(n)
          return { course: admin(n) }
        }
        const course = findCourse(Number(c))
        if (d === 'modules' && e === 'order') { reorder(course.modules, body.ids); return }
        if (d === 'modules') { const m = { id: nextId(), ...body, lessons: [] }; course.modules.push(m); return { module: m } }
        if (method === 'DELETE') { courses.splice(courses.indexOf(course), 1); return }
        if (method === 'PATCH') { Object.assign(course, body, { edited: true }); return { course: admin(course) } }
        return { course: { ...admin(course), modules: course.modules.map((m: Any) => ({ id: m.id, slug: m.slug, title: m.title, lessons: m.lessons.map(row) })) } }
      }
      if (b === 'modules') {
        const { c: course, m } = findModule(Number(c))
        if (d === 'lessons' && e === 'order') { reorder(m.lessons, body.ids); return }
        if (d === 'lessons') { const l = { id: nextId(), ...body, steps: [] }; m.lessons.push(l); return { lesson: row(l) } }
        if (method === 'DELETE') { course.modules.splice(course.modules.indexOf(m), 1); return }
        Object.assign(m, body)
        return { module: { id: m.id, slug: m.slug, title: m.title, lessons: m.lessons.map(row) } }
      }
      if (b === 'lessons') {
        const { c: course, m, l } = findLesson(Number(c))
        if (d === 'steps') { l.steps = body.steps; return { lesson: lessonOut(course, m, l) } }
        if (method === 'DELETE') { m.lessons.splice(m.lessons.indexOf(l), 1); return }
        if (method === 'PATCH') {
          const { moduleId, ...rest } = body
          Object.assign(l, rest)
          if (moduleId && moduleId !== m.id) { m.lessons.splice(m.lessons.indexOf(l), 1); findModule(moduleId).m.lessons.push(l) }
        }
        return { lesson: lessonOut(course, m, l) }
      }
    }
    return fail(404, 'not_found', 'Не найдено')
  }

  const middleware: Connect.NextHandleFunction = (req, res, next) => {
    if (!req.url?.startsWith('/api/')) { next(); return }
    handle(req, res).then(out => {
      if (out === undefined) { res.statusCode = 204; res.end(); return }
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(out))
    }, (e: unknown) => {
      const f = e instanceof Fail ? e : new Fail(500, 'internal', (e as Error).message)
      res.statusCode = f.status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ error: { code: f.code, message: f.message } }))
    })
  }
  return middleware
}

class Fail extends Error { constructor(public status: number, public code: string, message: string) { super(message) } }
function fail(status: number, code: string, message: string): never { throw new Fail(status, code, message) }

export function mockApi(): Plugin {
  return {
    name: 'mock-api',
    configureServer(server) { server.middlewares.use(createMock()) },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url ?? ''
        res.setHeader('Content-Security-Policy', path.startsWith('/react-sandbox.html') ? SANDBOX_CSP : CSP)
        if (path.startsWith('/react-sandbox') || path.startsWith('/runtimes/')) res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('X-Content-Type-Options', 'nosniff')
        next()
      })
      server.middlewares.use(createMock())
    },
  }
}
