// Сеанс задачи поверх симулятора: проверка и терминал. Без DOM: выполняется в git.worker.ts.
import { GitTask, HOME, type Condition, type ConditionResult, type EditorRequest, type RunResult } from './sim/index.ts'
import { headBranch, headHash } from './sim/repo.ts'

export interface Entry { input: string; out: { fd: 1 | 2; text: string }[]; clear?: boolean }
export interface View {
  /** Новые записи терминала; после open это вся история. */
  entries: Entry[]
  prompt: { dir: string; branch: string | null }
  repo: { graph: string; status: string } | null
  /** Что дописать в сохраняемый журнал команд. */
  log?: string
  editor?: EditorRequest
  /** Команда не закончена: нужна следующая строка. */
  incomplete?: boolean
}
export interface Completion { line: string; options: string[] }
export interface Checked { setupErrors: string[]; results: ConditionResult[]; output: string }

const ENTRY_LIMIT = 20_000
const ENTRIES = 200

const cut = (s: string) => s.length > ENTRY_LIMIT ? `${s.slice(0, ENTRY_LIMIT)}\n… вывод обрезан\n` : s
const entry = (r: RunResult): Entry => ({ input: cut(r.input), out: r.chunks.map(c => ({ fd: c.fd, text: cut(c.text) })), ...(r.clear ? { clear: true } : {}) })
const text = (r: RunResult) => r.chunks.map(c => c.text).join('')

export function check(setup: string, code: string, verify: Condition[]): Checked {
  const task = new GitTask(setup)
  if (task.setupErrors.length) return { setupErrors: task.setupErrors, results: [], output: '' }
  const output = cut(task.run(code).map(text).join(''))
  return { setupErrors: [], results: task.check(verify), output }
}

/** Команда, которая равносильна сохранению в редакторе: heredoc с маркером, которого нет в тексте. */
export function editorCommand(command: string, body: string): string {
  const lines = body.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n')
  let mark = 'EOF'
  while (lines.includes(mark)) mark += '_'
  return `${command} <<'${mark}'\n${body ? `${lines.join('\n')}\n` : ''}${mark}`
}

const COMMANDS = 'git ls cat cd echo nano mkdir rm mv cp touch pwd head tail grep wc sort uniq sed chmod sh clear'.split(' ')
const GIT = 'init clone config status add commit log show diff branch switch checkout restore merge rebase cherry-pick revert reset stash tag remote fetch pull push rm mv clean reflog bisect blame worktree submodule'.split(' ')

export class Shell {
  private task!: GitTask
  private log: string
  private readonly setup: string

  constructor(setup: string, log: string) {
    this.setup = setup
    this.log = log
  }

  open(): View {
    this.task = new GitTask(this.setup)
    if (this.task.setupErrors.length) throw new Error(this.task.setupErrors.join('\n'))
    let entries: Entry[] = []
    for (const r of this.task.run(this.log)) {
      if (r.clear) entries = []
      else entries.push(entry(r))
    }
    return this.view(entries.slice(-ENTRIES))
  }

  exec(input: string): View {
    const block = input.replace(/\r\n/g, '\n').replace(/^\n+|\s+$/g, '')
    if (!block) return this.view([{ input: '', out: [] }])
    // Иначе обратная косая черта склеит команду со следующей в журнале.
    if (/(?<!\\)(\\\\)*\\$/.test(block)) return { ...this.view([]), incomplete: true }
    let results: RunResult[]
    try { results = this.task.run(block) } catch (e) {
      // Симулятор упал посреди команды: возвращаемся к состоянию по журналу.
      this.open()
      return this.view([{ input: block, out: [{ fd: 2, text: `Симулятор не смог выполнить команду: ${cut((e as Error).message)}\n` }] }])
    }
    if (results[0]?.incomplete) return { ...this.view([]), incomplete: true }
    const syntax = results.length === 1 && results[0]!.code === 2 && text(results[0]!).startsWith('sh: синтаксическая ошибка')
    // Запрос без подсказки — это ошибка nano без файла или с папкой, редактор открывать незачем.
    const editor = results.findLast(r => r.editor?.hint)?.editor
    if (syntax) return this.view(results.map(entry))
    if (editor && results.length === 1) {
      this.open()
      return { ...this.view([]), editor }
    }
    this.log = this.log.trim() ? `${this.log.replace(/\n+$/, '')}\n${block}` : block
    return { ...this.view(results.map(entry)), log: block, ...(editor ? { editor } : {}) }
  }

  complete(line: string): Completion {
    const { session } = this.task
    const word = /[^\s;&|<>]*$/.exec(line)![0]
    const before = line.slice(0, line.length - word.length).split(/[;&|]/).pop()!.trim().split(/\s+/).filter(Boolean)
    let found: string[]
    if (!before.length) found = COMMANDS.filter(c => c.startsWith(word)).map(c => `${c} `)
    else if (before.length === 1 && before[0] === 'git') found = GIT.filter(c => c.startsWith(word)).map(c => `${c} `)
    else {
      const slash = word.lastIndexOf('/') + 1, dir = word.slice(0, slash), name = word.slice(slash)
      const { fs } = session.state, path = fs.resolve(dir || '.', session.cwd)
      found = fs.isDir(path)
        ? fs.list(path).filter(n => n.startsWith(name) && (name.startsWith('.') || !n.startsWith('.'))).map(n => `${dir}${n}${fs.isDir(fs.resolve(n, path)) ? '/' : ' '}`)
        : []
      const here = session.state.find(session.cwd)
      if (before[0] === 'git' && here) {
        const branches = here.repo.list('refs/heads/').map(r => r.slice(11)).filter(b => b.startsWith(word)).map(b => `${b} `)
        found = [...new Set([...found, ...branches])]
      }
    }
    if (!found.length) return { line, options: [] }
    let common = found[0]!
    for (const f of found) while (!f.startsWith(common)) common = common.slice(0, -1)
    return { line: line.slice(0, line.length - word.length) + (common.length > word.length ? common : word), options: found.length > 1 ? found.map(f => f.trim()) : [] }
  }

  private view(entries: Entry[]): View {
    const { session } = this.task
    const { state, cwd } = session
    const here = state.find(cwd)
    const dir = cwd === HOME || cwd.startsWith(`${HOME}/`) ? `~${cwd.slice(HOME.length)}` : cwd
    let branch: string | null = null
    if (here) {
      const { repo, wt } = here
      const head = headHash(repo, wt)
      const doing = wt.mergeHeads.length ? 'MERGING' : wt.sequence?.kind.toUpperCase() ?? (wt.bisect ? 'BISECTING' : '')
      branch = (headBranch(wt) ?? (head ? state.short(head) : 'HEAD')) + (doing ? `|${doing}` : '')
    }
    return { entries, prompt: { dir, branch }, repo: here ? this.overview() : null }
  }

  /** Граф и статус для панели. Не должны менять ни часы, ни историю команд, ни $?. */
  private overview(): { graph: string; status: string } {
    const { session } = this.task
    const inner = session as unknown as { last: number }
    const saved = { clock: session.state.clock, count: session.history.length, last: inner.last }
    try {
      const run = (command: string) => { const r = session.script(command)[0]; return r && !r.code ? cut(text(r)).trimEnd() : '' }
      return { graph: run('git log --graph --all --oneline --decorate -n 30'), status: run('git status -s -b') }
    } finally {
      session.state.clock = saved.clock
      session.history.length = saved.count
      inner.last = saved.last
    }
  }
}
