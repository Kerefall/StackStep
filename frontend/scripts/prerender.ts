// Статические страницы для поисковиков: главная, курсы и уроки из ../content, robots.txt и sitemap.xml.
// React при запуске заменяет содержимое #root. Ответов на квизы и решений задач здесь нет.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement as h, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Plugin } from 'vite'
import { LANGUAGE_NAMES } from '../src/lib/text.ts'

const SITE = (process.env.SITE_URL || 'https://stackstep.vercel.app').replace(/\/+$/, '')
const CONTENT = process.env.CONTENT_DIR || fileURLToPath(new URL('../../content', import.meta.url))
// Заголовки совпадают с теми, что ставят страницы React.
const HOME_TITLE = 'StackStep — бесплатные курсы программирования'
const HOME_TEXT = 'Бесплатные курсы по Go, JavaScript, SQL, Git, Python, React и C#. Короткие уроки и задачи, которые запускаются прямо в браузере.'
const CLOSED = ['/admin', '/profile', '/login', '/register', '/reset']

interface Step { type: string; title: string; file?: string; question?: string }
interface Lesson { slug: string; title: string; summary: string; minutes: number; steps: (Step & { text: string })[] }
interface Course { slug: string; title: string; description: string; language: string; level: string; modules: { title: string; lessons: Lesson[] }[] }
interface Page { path: string; title: string; description: string; crumbs: [string, string][]; body: ReactNode }

function readCourses(warn: (m: string) => void): Course[] {
  const json = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
  const order = ['go', 'js', 'sql', 'git', 'python', 'react', 'csharp']
  const rank = (d: string) => (order.indexOf(d) + 1) || order.length + 1
  return readdirSync(CONTENT).filter(d => existsSync(join(CONTENT, d, 'course.json'))).sort((a, b) => rank(a) - rank(b)).flatMap(dir => {
    try {
      const c = json(join(CONTENT, dir, 'course.json'))
      const modules = c.modules.map((m: { title: string; lessons: string[] }) => ({
        title: m.title,
        lessons: m.lessons.flatMap(slug => {
          const base = join(CONTENT, dir, 'lessons', slug)
          try {
            const l = json(join(base, 'lesson.json'))
            const steps = l.steps.map((s: Step) => ({ ...s, text: s.type === 'quiz' ? s.question ?? '' : readFileSync(resolve(base, s.file!), 'utf8') }))
            return [{ ...l, slug, steps }]
          } catch (e) { warn(`урок ${dir}/${slug} пропущен: ${(e as Error).message}`); return [] }
        }),
      }))
      return [{ ...c, modules }]
    } catch (e) { warn(`курс ${dir} пропущен: ${(e as Error).message}`); return [] }
  })
}

const components: Components = {
  a: ({ href, children }) => h('a', { href, ...(/^(#|\/(?![/\\]))/.test(href ?? '') ? {} : { rel: 'noopener noreferrer' }) }, children),
  h1: ({ children }) => h('h2', null, children),
  pre: ({ children }) => h('figure', { className: 'code-block' }, h('pre', null, children)),
  table: ({ children }) => h('div', { className: 'table-scroll' }, h('table', null, children)),
}
const markdown = (text: string) => h('div', { className: 'prose' }, h(ReactMarkdown, { remarkPlugins: [remarkGfm], skipHtml: true, disallowedElements: ['img'], components }, text))

const a = (href: string, text: ReactNode, className?: string) => h('a', { href, className }, text)

/** Та же разметка и классы, что у Layout, чтобы страница не прыгала при запуске React. */
const shell = (body: ReactNode) => renderToStaticMarkup(h('div', { 'data-prerender': true },
  h('header', { className: 'site-header' }, a('/', 'StackStep', 'wordmark'),
    h('nav', { 'aria-label': 'Основная' }, a('/#courses', 'Курсы', 'nav-link courses-link'), h('span', { className: 'icon-button' }))),
  h('main', { id: 'main' }, body),
  h('footer', { className: 'site-footer' }, a('/privacy', 'Личные данные'))))

function homePage(courses: Course[]): Page {
  return {
    path: '/', title: HOME_TITLE, description: HOME_TEXT, crumbs: [],
    body: h('div', { className: 'page' },
      h('section', { className: 'intro' }, h('div', null,
        h('h1', null, 'Программирование короткими уроками'),
        h('p', null, 'Урок занимает 4–8 минут: одна мысль, пример и задача. Код запускается прямо в браузере, ничего устанавливать не нужно.'),
        h('p', null, 'Все курсы бесплатные. Начать можно без регистрации.'))),
      h('section', { id: 'courses' }, h('h2', null, 'Курсы'),
        h('ul', { className: 'course-list' }, courses.map(c => h('li', { key: c.slug, 'data-lang': c.language },
          h('h3', null, a(`/courses/${c.slug}`, c.title)), h('p', null, c.description)))))),
  }
}

function coursePage(c: Course): Page {
  const path = `/courses/${c.slug}`
  let n = 0
  return {
    path, title: `${c.title} — StackStep`, description: c.description, crumbs: [['StackStep', '/'], [c.title, path]],
    body: h('div', { className: 'page course', 'data-lang': c.language },
      h('header', { className: 'course-head' },
        h('p', { className: 'lang-name' }, (LANGUAGE_NAMES as Record<string, string>)[c.language] ?? c.language),
        h('h1', null, c.title), h('p', { className: 'lead' }, c.description), h('p', { className: 'muted' }, c.level)),
      h('h2', null, 'Содержание'),
      c.modules.map((m, i) => h('section', { key: i, className: 'outline' }, h('h3', null, `${i + 1}. ${m.title}`),
        h('ol', { className: 'lessons' }, m.lessons.map(l => h('li', { key: l.slug }, h('a', { href: `${path}/${l.slug}` },
          h('span', { className: 'line-no' }, ++n), h('span', { className: 'lesson-title' }, l.title),
          h('span', { className: 'lesson-meta' }, `${l.minutes} мин`)))))))),
  }
}

function lessonPages(c: Course): Page[] {
  const base = `/courses/${c.slug}`
  const all = c.modules.flatMap(m => m.lessons.map(l => ({ l, module: m.title })))
  return all.map(({ l, module }, i) => {
    const prev = all[i - 1]?.l, next = all[i + 1]?.l
    return {
      path: `${base}/${l.slug}`, title: `${l.title} — ${c.title} — StackStep`, description: l.summary,
      crumbs: [['StackStep', '/'], [c.title, base], [l.title, `${base}/${l.slug}`]],
      body: h('div', { className: 'lesson', 'data-lang': c.language },
        h('nav', { className: 'lesson-bar', 'aria-label': 'Путь' }, h('div', { className: 'lesson-place' },
          a('/', 'StackStep'), a(base, c.title), h('span', { className: 'lesson-module' }, module))),
        h('header', { className: 'lesson-head' }, h('h1', null, l.title), h('p', null, l.summary)),
        l.steps.map((s, k) => h('article', { key: k, className: 'step' }, h('h2', { className: 'step-title' }, s.title), markdown(s.text))),
        h('nav', { className: 'step-footer', 'aria-label': 'Соседние уроки' },
          prev ? a(`${base}/${prev.slug}`, `Назад: ${prev.title}`, 'button quiet') : h('span'),
          next ? a(`${base}/${next.slug}`, `Дальше: ${next.title}`, 'button quiet') : h('span'))),
    }
  })
}

const escape = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const clip = (s: string) => s.length <= 200 ? s : `${s.slice(0, 199).replace(/\s+\S*$/, '')}…`

/** data-seo: приложение убирает эти теги, когда посетитель уходит на другую страницу. */
function html(template: string, p: Page): string {
  const url = SITE + p.path, text = clip(p.description)
  const meta = (key: string, name: string, value: string) => `<meta data-seo ${key}="${name}" content="${escape(value)}">`
  const ld = p.crumbs.length && {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: p.crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
  }
  const head = [
    meta('name', 'description', text), `<link data-seo rel="canonical" href="${escape(url)}">`,
    meta('property', 'og:type', p.path === '/' ? 'website' : 'article'), meta('property', 'og:site_name', 'StackStep'),
    meta('property', 'og:locale', 'ru_RU'), meta('property', 'og:title', p.title), meta('property', 'og:description', text),
    meta('property', 'og:url', url), meta('property', 'og:image', `${SITE}/og.png`),
    meta('name', 'twitter:card', 'summary_large_image'), meta('name', 'twitter:title', p.title),
    meta('name', 'twitter:description', text), meta('name', 'twitter:image', `${SITE}/og.png`),
    // Блок данных, не скрипт: CSP его не касается.
    ...(ld ? [`<script data-seo type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`] : []),
  ].join('\n    ')
  return template
    .replace(/\s*<meta name="description"[^>]*>/, '')
    .replace('<title>StackStep</title>', () => `<title data-seo>${escape(p.title)}</title>`)
    .replace('</head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${shell(p.body)}</div>`)
}

export function prerender(): Plugin {
  return {
    name: 'prerender',
    apply: 'build',
    writeBundle(options, bundle) {
      const index = bundle['index.html']
      if (index?.type !== 'asset') return
      const template = String(index.source)
      const put = (file: string, data: string) => {
        const f = join(options.dir!, file)
        mkdirSync(dirname(f), { recursive: true })
        writeFileSync(f, data)
      }
      // Пустая оболочка для всех остальных адресов (vercel.json, static.go).
      put('app.html', template)
      const courses = existsSync(CONTENT) ? readCourses(m => { this.warn(m) }) : []
      if (!courses.length) this.warn(`нет курсов в ${CONTENT}: страницы для поисковиков не созданы`)
      if (!template.includes('<div id="root"></div>') || !template.includes('<title>StackStep</title>')) this.error('index.html изменился: поправьте scripts/prerender.ts')
      const pages = courses.length ? [homePage(courses), ...courses.flatMap(c => [coursePage(c), ...lessonPages(c)])] : []
      const titles = new Set<string>()
      for (const p of pages) {
        if (titles.has(p.title)) this.warn(`повторяется заголовок «${p.title}» (${p.path})`)
        titles.add(p.title)
        put(`${p.path.slice(1)}${p.path === '/' ? '' : '/'}index.html`, html(template, p))
      }
      put('robots.txt', `User-agent: *\n${CLOSED.map(p => `Disallow: ${p}\n`).join('')}\nSitemap: ${SITE}/sitemap.xml\n`)
      const urls = [...(pages.length ? pages.map(p => p.path) : ['/']), '/privacy']
      put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${escape(SITE + u)}</loc></url>`).join('\n')}\n</urlset>\n`)
      this.info(`статических страниц: ${pages.length}`)
    },
  }
}
