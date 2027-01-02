// Условия verify.json. Формат описан в tools/checkers/README.md.
import { aheadBehind } from './basic.ts'
import { Config, compareFiles, headBranch, headHash, type Repo, type Worktree } from './repo.ts'
import { commitOf, parseRange, resolve, upstreamOf, walk } from './revs.ts'
import { Session, type RunResult } from './session.ts'
import { subjectOf } from './state.ts'
import { normalizePath } from './util.ts'

export interface Condition { type: string; name: string; not?: boolean; repo?: string; [field: string]: unknown }
export interface ConditionResult { name: string; passed: boolean; message?: string }

const FIELDS: Record<string, string> = {
  repo: 'bare', head: 'branch detached', branch: 'branch', branches: 'equals', commits: 'ref range count min max noMerges firstParent',
  commit: 'ref message matches parents author files empty', log: 'ref range subjects firstParent contains', same: 'a b', 'same-tree': 'a b', ancestor: 'ancestor descendant',
  file: 'path in content contains matches', 'conflict-free': 'paths', status: 'clean staged modified deleted untracked conflicted', operation: 'is', tracked: 'path', ignored: 'path',
  tag: 'tag annotated at message', config: 'key value matches scope', remote: 'remote url', upstream: 'branch upstream', stash: 'count min message', worktree: 'path branch',
  submodule: 'path url', hook: 'hook', reflog: 'matches ref', command: 'matches ok', output: 'matches contains',
}
const REQUIRED: Record<string, string> = {
  branch: 'branch', branches: 'equals', log: 'subjects', same: 'a b', 'same-tree': 'a b', ancestor: 'ancestor', file: 'path', operation: 'is', tracked: 'path', ignored: 'path', tag: 'tag', config: 'key',
  remote: 'remote', upstream: 'branch upstream', worktree: 'path', submodule: 'path', hook: 'hook', reflog: 'matches', command: 'matches',
}

/** Ошибки автора в verify.json. Пустой список — формат верный. */
export function validateConditions(list: unknown): string[] {
  if (!Array.isArray(list) || !list.length) return ['verify должен быть непустым массивом условий']
  return (list as Partial<Condition>[]).flatMap((c, i) => {
    const w = `условие ${i + 1}${c.type ? ` (${c.type})` : ''}`, out: string[] = []
    if (!c.type || !(c.type in FIELDS)) return [`${w}: неизвестный type, есть: ${Object.keys(FIELDS).join(', ')}`]
    if (!c.name) out.push(`${w}: нужен name — текст для ученика`)
    const allowed = ['type', 'name', 'not', 'repo', ...FIELDS[c.type]!.split(' ')]
    for (const k of Object.keys(c)) if (!allowed.includes(k)) out.push(`${w}: лишнее поле ${k}, допустимы: ${allowed.join(', ')}`)
    for (const k of (REQUIRED[c.type] ?? '').split(' ').filter(Boolean)) if (c[k] === undefined) out.push(`${w}: нужно поле ${k}`)
    if (c.type !== 'repo' && !REQUIRED[c.type] && c.type !== 'conflict-free' && !FIELDS[c.type]!.split(' ').some(k => c[k] !== undefined && k !== 'ref' && k !== 'range')) out.push(`${w}: не задано, что проверять`)
    if (typeof c['matches'] === 'string') try { new RegExp(c['matches'], 'm') } catch { out.push(`${w}: неверное регулярное выражение`) }
    return out
  })
}

const norm = (s: string) => s.replace(/\r\n/g, '\n').split('\n').map(l => l.trimEnd()).join('\n').replace(/\n+$/, '')
const list = (l: string[]) => l.length ? l.join(', ') : 'нет'
const equalSets = (a: string[], b: string[]) => a.length === b.length && [...a].sort().every((v, i) => v === [...b].sort()[i])

export function checkConditions(session: Session, start: string, conditions: Condition[]): ConditionResult[] {
  return conditions.map(c => {
    let ok: boolean, detail: string
    try { [ok, detail] = one(session, start, c) } catch (e) { ok = false; detail = (e as Error).message.split('\n')[0]!.replace(/^(fatal|error): /, '') }
    const passed = ok !== !!c.not
    return passed ? { name: c.name, passed } : { name: c.name, passed, message: detail || 'условие не выполнено' }
  })
}

function one(session: Session, start: string, c: Condition): [boolean, string] {
  const s = session.state
  const str = (k: string) => c[k] as string, num = (k: string) => c[k] as number | undefined
  const re = () => new RegExp(str('matches'), 'm')
  if (c.type === 'command') {
    const hit = session.history.find(h => re().test(h.input) && (!c['ok'] || h.code === 0))
    return [!!hit, 'нужная команда ещё не выполнена']
  }
  if (c.type === 'output') {
    const test = c['contains'] !== undefined ? (t: string) => t.includes(str('contains')) : (t: string) => re().test(t)
    return [session.history.some(h => test(h.output)), 'в выводе ваших команд этого пока нет']
  }
  const dir = c.repo ? normalizePath(c.repo, start) : start, found = s.find(dir)
  if (c.type === 'repo') {
    const exact = !!found && (found.repo.bare && found.wt === found.repo.main ? found.repo.gitDir : found.wt.root) === dir
    return [exact && (c['bare'] === undefined || found.repo.bare === c['bare']), exact ? `репозиторий ${found.repo.bare ? '' : 'не '}bare` : `в ${dir} нет репозитория`]
  }
  if (!found) return [false, `в ${dir} нет репозитория`]
  const { repo, wt } = found, x = { s, repo, wt, cwd: dir }
  const ref = () => commitOf(x, (c['ref'] as string | undefined) ?? 'HEAD', () => new Error(`ревизии ${(c['ref'] as string | undefined) ?? 'HEAD'} нет`))
  const rev = (r: string) => commitOf(x, r, () => new Error(`ревизии ${r} нет`))
  const commits = (o: { firstParent?: boolean }) => {
    const r = c['range'] ? parseRange(x, [str('range')], null) : { include: [ref()], exclude: [] }
    return walk(x, { include: r.include, exclude: r.exclude, ...o, topo: true })
  }
  switch (c.type) {
    case 'head': {
      const b = headBranch(wt)
      return [c['detached'] ? b === null : b === str('branch'), b === null ? 'HEAD отсоединён' : `вы на ветке ${b}`]
    }
    case 'branch': { const b = str('branch'); const has = repo.refs.has(`refs/heads/${b}`) || repo.refs.has(`refs/remotes/${b}`); return [has, has ? `ветка ${b} есть` : `ветки ${b} нет; есть: ${list(repo.list('refs/heads/').map(r => r.slice(11)))}`] }
    case 'branches': { const l = repo.list('refs/heads/').map(r => r.slice(11)); return [equalSets(l, c['equals'] as string[]), `ветки сейчас: ${list(l)}`] }
    case 'commits': {
      const n = commits({ firstParent: !!c['firstParent'] }).filter(h => !c['noMerges'] || s.store.commit(h).parents.length < 2).length
      return [(num('count') === undefined || n === num('count')) && n >= (num('min') ?? 0) && n <= (num('max') ?? Infinity), `коммитов сейчас: ${n}`]
    }
    case 'commit': {
      const h = ref(), k = s.store.commit(h), subj = subjectOf(k.message)
      if (c['message'] !== undefined && subj !== str('message')) return [false, `заголовок коммита: «${subj}»`]
      if (c['matches'] !== undefined && !re().test(k.message)) return [false, `сообщение коммита: «${subj}»`]
      if (c['parents'] !== undefined && k.parents.length !== num('parents')) return [false, `родителей у коммита: ${k.parents.length}`]
      if (c['author'] !== undefined && !`${k.author.name} <${k.author.email}>`.includes(str('author'))) return [false, `автор коммита: ${k.author.name} <${k.author.email}>`]
      const changed = compareFiles(s.store, s.store.files(k.parents[0] ?? null), s.store.files(h), false).map(f => f.path)
      if (c['files'] !== undefined && !equalSets(changed, c['files'] as string[])) return [false, `в коммите изменены: ${list(changed)}`]
      if (c['empty'] !== undefined && (changed.length === 0) !== c['empty']) return [false, `в коммите изменены: ${list(changed)}`]
      return [true, `коммит ${s.short(h)} подходит`]
    }
    case 'log': {
      const got = commits({ firstParent: !!c['firstParent'] }).map(h => s.subject(h)), want = c['subjects'] as string[]
      return [c['contains'] ? want.every(w => got.includes(w)) : got.length === want.length && got.every((g, i) => g === want[i]), `история сейчас: ${list(got.slice(0, 8).map(g => `«${g}»`))}${got.length > 8 ? '…' : ''}`]
    }
    case 'same': return [rev(str('a')) === rev(str('b')), `${str('a')} и ${str('b')} указывают на ${rev(str('a')) === rev(str('b')) ? 'один коммит' : 'разные коммиты'}`]
    case 'same-tree': return [s.store.commit(rev(str('a'))).tree === s.store.commit(rev(str('b'))).tree, `содержимое ${str('a')} и ${str('b')} ${s.store.commit(rev(str('a'))).tree === s.store.commit(rev(str('b'))).tree ? 'совпадает' : 'различается'}`]
    case 'ancestor': {
      const a = rev(str('ancestor')), d = rev((c['descendant'] as string | undefined) ?? 'HEAD')
      return [s.isAncestor(a, d), `${str('ancestor')} ${s.isAncestor(a, d) ? '' : 'не '}входит в историю ${(c['descendant'] as string | undefined) ?? 'HEAD'}${s.isAncestor(a, d) ? '' : ` (не хватает коммитов: ${aheadBehind(s, a, d)[0]})`}`]
    }
    case 'file': {
      const where = (c['in'] as string | undefined) ?? 'worktree', p = str('path')
      const text = where === 'worktree' ? s.fs.read(normalizePath(p, wt.root || dir)) : where === 'index' ? textOf(session, wt.index.get(p)?.hash) : textOf(session, s.store.files(rev(where)).get(p)?.hash)
      const place = where === 'worktree' ? 'в рабочей папке' : where === 'index' ? 'в индексе' : `в ${where}`
      if (text === undefined) return [false, `файла ${p} ${place} нет`]
      if (c['content'] !== undefined && norm(text) !== norm(str('content'))) return [false, `содержимое ${p} ${place} отличается`]
      const parts = c['contains'] === undefined ? [] : [c['contains'] as string | string[]].flat()
      const miss = parts.find(t => !text.includes(t))
      if (miss !== undefined) return [false, `в ${p} ${place} нет «${miss}»`]
      if (c['matches'] !== undefined && !re().test(text)) return [false, `содержимое ${p} ${place} не подходит`]
      return [true, `файл ${p} ${place} есть`]
    }
    case 'conflict-free': {
      if (wt.conflicts.size) return [false, `не разрешены конфликты: ${list([...wt.conflicts.keys()])}`]
      const bad = ((c['paths'] as string[] | undefined) ?? [...wt.index.keys()]).filter(p => /^(<<<<<<< |>>>>>>> |=======$)/m.test(s.fs.read(`${wt.root}/${p}`) ?? ''))
      return [!bad.length, `остались маркеры конфликта: ${list(bad)}`]
    }
    case 'status': return statusCheck(session, repo, wt, c)
    case 'operation': {
      const now = wt.mergeHeads.length ? 'merge' : wt.sequence?.kind ?? (wt.bisect ? 'bisect' : 'none')
      return [now === str('is'), now === 'none' ? 'незавершённых операций нет' : `не завершено: ${now}`]
    }
    case 'tracked': { const t = wt.index.has(str('path')) || [...wt.index.keys()].some(p => p.startsWith(`${str('path')}/`)); return [t, `${str('path')} ${t ? '' : 'не '}отслеживается`] }
    case 'ignored': { const p = str('path'), i = s.ignore(repo, wt).ignored(p.replace(/\/$/, ''), p.endsWith('/') || s.fs.isDir(`${wt.root}/${p}`)); return [i, `${p} ${i ? '' : 'не '}игнорируется`] }
    case 'tag': {
      const h = repo.refs.get(`refs/tags/${str('tag')}`), o = h && s.store.map.get(h)
      if (!h || !o) return [false, `тега ${str('tag')} нет`]
      if (c['annotated'] !== undefined && (o.type === 'tag') !== c['annotated']) return [false, `тег ${str('tag')} ${o.type === 'tag' ? 'аннотированный' : 'лёгкий'}`]
      if (c['at'] !== undefined && s.store.peel(h) !== rev(str('at'))) return [false, `тег ${str('tag')} стоит на другом коммите: «${s.subject(s.store.peel(h))}»`]
      if (c['message'] !== undefined && (o.type !== 'tag' || norm(o.message) !== norm(str('message')))) return [false, `сообщение тега: «${o.type === 'tag' ? norm(o.message) : ''}»`]
      return [true, `тег ${str('tag')} есть`]
    }
    case 'config': {
      const v = c['scope'] === 'local' ? repo.config.get(str('key')) : c['scope'] === 'global' ? s.global.get(str('key')) : s.config(repo, str('key'))
      const ok = v !== undefined && (c['value'] === undefined || v === str('value')) && (c['matches'] === undefined || re().test(v))
      return [ok, v === undefined ? `${str('key')} не задан` : `${str('key')} = ${v}`]
    }
    case 'remote': { const u = repo.config.get(`remote.${str('remote')}.url`); return [u !== undefined && (c['url'] === undefined || u === str('url')), u === undefined ? `удалённого репозитория ${str('remote')} нет` : `адрес ${str('remote')}: ${u}`] }
    case 'upstream': { const u = upstreamOf(s, repo, str('branch')); return [u?.short === str('upstream'), u ? `${str('branch')} отслеживает ${u.short}` : `${str('branch')} ничего не отслеживает`] }
    case 'stash': {
      const l = repo.logs.get('refs/stash') ?? [], n = l.length
      if (c['message'] !== undefined && !l.at(-1)?.message.includes(str('message'))) return [false, n ? `последняя запись stash: «${l.at(-1)!.message}»` : 'stash пуст']
      return [(num('count') === undefined || n === num('count')) && n >= (num('min') ?? 0), `записей в stash: ${n}`]
    }
    case 'worktree': {
      const t = repo.trees.slice(repo.bare ? 1 : 0).find(q => q.root === normalizePath(str('path'), start))
      return [!!t && (c['branch'] === undefined || headBranch(t) === str('branch')), t ? `в ${str('path')} ветка ${headBranch(t) ?? '(HEAD отсоединён)'}` : `рабочего дерева ${str('path')} нет`]
    }
    case 'submodule': {
      const m = Config.parse(s.fs.read(`${wt.root}/.gitmodules`) ?? ''), sec = m.sections.find(q => q.name === 'submodule' && m.get(`submodule.${q.sub}.path`) === str('path'))
      const ok = !!sec && wt.index.get(str('path'))?.mode === '160000'
      return [ok && (c['url'] === undefined || m.get(`submodule.${sec.sub}.url`) === str('url')), ok ? `подмодуль ${str('path')} есть` : `подмодуля ${str('path')} нет`]
    }
    case 'hook': {
      const d = s.config(repo, 'core.hooksPath'), f = s.fs.files.get(`${d ? normalizePath(d, wt.root) : `${repo.gitDir}/hooks`}/${str('hook')}`)
      return [!!f?.exec, f ? f.exec ? `хук ${str('hook')} есть` : `файл ${str('hook')} не исполняемый` : `хука ${str('hook')} нет`]
    }
    case 'reflog': {
      const r = c['ref'] as string | undefined, l = !r || r === 'HEAD' ? wt.log : repo.logs.get(`refs/heads/${r}`) ?? []
      return [l.some(e => re().test(e.message)), 'в reflog нет нужной записи']
    }
    default: return [false, `неизвестное условие ${c.type}`]
  }
}
const textOf = (session: Session, h: string | undefined) => h === undefined ? undefined : session.state.store.text(h)

function statusCheck(session: Session, repo: Repo, wt: Worktree, c: Condition): [boolean, string] {
  const st = session.state.status(repo, wt)
  const now: Record<string, string[]> = {
    staged: st.staged.map(f => f.path), modified: st.unstaged.filter(f => f.status === 'M').map(f => f.path), deleted: st.unstaged.filter(f => f.status === 'D').map(f => f.path),
    untracked: st.untracked, conflicted: [...wt.conflicts.keys()],
  }
  const title: Record<string, string> = { staged: 'в индексе', modified: 'изменены', deleted: 'удалены', untracked: 'не отслеживаются', conflicted: 'в конфликте' }
  const text = Object.entries(now).filter(([, l]) => l.length).map(([k, l]) => `${title[k]}: ${l.join(', ')}`).join('; ') || 'рабочая папка чистая'
  if (c['clean'] !== undefined) return [Object.values(now).every(l => !l.length) === c['clean'], text]
  return [Object.keys(now).every(k => c[k] === undefined || equalSets(now[k]!, c[k] as string[])), text]
}

/** Задача git: setup, затем команды ученика. */
export class GitTask {
  session = new Session()
  start: string
  setupErrors: string[] = []
  constructor(setup: string) {
    for (const r of this.session.script(setup)) if (r.code) this.setupErrors.push(`setup, «${r.input.split('\n')[0]}»: код ${r.code}. ${r.chunks.map(c => c.text).join('').trim()}`)
    this.start = this.session.cwd
    this.session.history = []
  }
  run(source: string): RunResult[] { return this.session.script(source) }
  check(conditions: Condition[]): ConditionResult[] { return checkConditions(this.session, this.start, conditions) }
}
export { headHash, resolve }
