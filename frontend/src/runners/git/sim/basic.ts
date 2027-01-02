// Команды рабочей папки: status, add, commit, rm, mv, clean, restore, reset, stash, tag.
import { parseArgs, type Ctx, type Parsed } from './context.ts'
import { GitError, compareFiles, fatal, headBranch, headHash, headRef, unsupported, type FileChange, type Flat, type Person, type Repo, type Worktree } from './repo.ts'
import { commitOf, fullRef, pathMatcher, resolve, upstreamOf } from './revs.ts'
import { DIFF_SPEC, diffOptions, fastForwardStat, formatDate, renderDiff, sourceOf } from './show.ts'
import { EditorNeeded, cleanMessage, relPath, subjectOf, type MergeResult, type State } from './state.ts'
import { basename, cmp, dirname, globToRegExp, inside } from './util.ts'

/** Имя для «HEAD detached at …»: ветка или тег, если они всё ещё там, иначе короткий хеш. */
export function detachedName(x: Pick<Ctx, 's' | 'repo' | 'wt'>): { at: { new: string } | undefined; name: string } {
  const at = x.wt.log.findLast(l => l.message.startsWith('checkout: moving'))
  const target = at ? / to (\S+)$/.exec(at.message)?.[1] : undefined
  const ref = target && !/^HEAD|^@/.test(target) ? fullRef(x.repo, target) : null
  return { at, name: ref && x.s.store.peel(x.repo.ref(ref)!) === at!.new ? target! : x.s.short(at?.new ?? headHash(x.repo, x.wt)!) }
}

export const labels: Record<string, string> = { A: 'new file:   ', M: 'modified:   ', D: 'deleted:    ', R: 'renamed:    ', T: 'typechange: ' }

/** Сколько коммитов ветка впереди и позади. */
export function aheadBehind(s: State, a: string, b: string): [number, number] {
  const x = s.ancestors([a]), y = s.ancestors([b])
  return [[...x].filter(h => !y.has(h)).length, [...y].filter(h => !x.has(h)).length]
}

export function trackingText(s: State, repo: Repo, branch: string): string {
  const up = upstreamOf(s, repo, branch), own = repo.refs.get(`refs/heads/${branch}`)
  if (!up || !own) return ''
  const h = repo.ref(up.ref)
  if (!h) return `Your branch is based on '${up.short}', but the upstream is gone.\n  (use "git branch --unset-upstream" to fixup)\n`
  const [ahead, behind] = aheadBehind(s, own, h)
  const n = (k: number) => `${k} commit${k === 1 ? '' : 's'}`
  if (!ahead && !behind) return `Your branch is up to date with '${up.short}'.\n`
  if (!behind) return `Your branch is ahead of '${up.short}' by ${n(ahead)}.\n  (use "git push" to publish your local commits)\n`
  if (!ahead) return `Your branch is behind '${up.short}' by ${n(behind)}, and can be fast-forwarded.\n  (use "git pull" to update your local branch)\n`
  return `Your branch and '${up.short}' have diverged,\nand have ${ahead} and ${behind} different commits each, respectively.\n  (use "git pull" if you want to integrate the remote branch with yours)\n`
}

function operationText(x: Pick<Ctx, 's' | 'repo' | 'wt'>): string {
  const { s, wt } = x, seq = wt.sequence, bad = wt.conflicts.size > 0
  let out = ''
  if (wt.mergeHeads.length) {
    out += bad ? 'You have unmerged paths.\n  (fix conflicts and run "git commit")\n  (use "git merge --abort" to abort the merge)\n\n'
      : 'All conflicts fixed but you are still merging.\n  (use "git commit" to conclude merge)\n\n'
  } else if (seq?.kind === 'rebase') {
    const item = (t: { action: string; hash?: string; arg?: string }) => `   ${t.action}${t.hash ? ` ${s.short(t.hash)} # ${s.subject(t.hash)}` : t.arg ? ` ${t.arg}` : ''}\n`
    const n = seq.done.length, m = seq.todo.length
    out += `interactive rebase in progress; onto ${s.short(seq.onto)}\n`
    {
      out += n ? `Last command${n > 1 ? 's' : ''} done (${n} command${n > 1 ? 's' : ''} done):\n${seq.done.slice(-2).map(item).join('')}${n > 2 ? '  (see more in file .git/rebase-merge/done)\n' : ''}` : 'No commands done.\n'
      out += m ? `Next command${m > 1 ? 's' : ''} to do (${m} remaining command${m > 1 ? 's' : ''}):\n${seq.todo.slice(0, 2).map(item).join('')}  (use "git rebase --edit-todo" to view and edit)\n` : 'No commands remaining.\n'
    }
    const where = seq.headName ? ` branch '${seq.headName.replace('refs/heads/', '')}' on '${s.short(seq.onto)}'` : ''
    if (bad) out += `You are currently rebasing${where}.\n  (fix conflicts and then run "git rebase --continue")\n  (use "git rebase --skip" to skip this patch)\n  (use "git rebase --abort" to check out the original branch)\n\n`
    else if (seq.stopped?.amend) out += `You are currently editing a commit while rebasing${where}.\n  (use "git commit --amend" to amend the current commit)\n  (use "git rebase --continue" once you are satisfied with your changes)\n\n`
    else out += `You are currently rebasing${where}.\n  (all conflicts fixed: run "git rebase --continue")\n\n`
  } else if (seq?.current) {
    const [ing, cmd] = seq.kind === 'revert' ? ['reverting', 'revert'] : ['cherry-picking', 'cherry-pick']
    out += `You are currently ${ing} commit ${s.short(seq.current)}.\n  (${bad ? 'fix conflicts and' : 'all conflicts fixed:'} run "git ${cmd} --continue")\n  (use "git ${cmd} --skip" to skip this patch)\n  (use "git ${cmd} --abort" to cancel the ${cmd} operation)\n\n`
  }
  if (wt.bisect) out += `You are currently bisecting, started from branch '${wt.bisect.start}'.\n  (use "git bisect reset" to get back to the original branch)\n\n`
  return out
}

const unmergedLabel = (c: { 1?: unknown; 2?: unknown; 3?: unknown }): [string, string] =>
  c[2] && c[3] ? c[1] ? ['both modified:   ', 'UU'] : ['both added:      ', 'AA'] : c[2] ? c[1] ? ['deleted by them: ', 'UD'] : ['added by us:     ', 'AU']
    : c[3] ? c[1] ? ['deleted by us:   ', 'DU'] : ['added by them:   ', 'UA'] : ['both deleted:    ', 'DD']

export function longStatus(x: Ctx, showIgnored = false): string {
  const { s, repo, wt } = x
  const st = s.status(repo, wt), head = headHash(repo, wt), branch = headBranch(wt)
  const q = (p: string) => s.quote(repo, relPath(wt, x.cwd, p))
  let out = ''
  // Подсказку про restore --staged git не показывает, пока коммит создаёт операция.
  const busy = wt.mergeHeads.length > 0 || (wt.sequence?.kind === 'cherry-pick' && !!wt.sequence.current)
  if (wt.sequence?.kind === 'rebase') { /* заголовок печатает operationText */ } else if (branch !== null) out += `On branch ${branch}\n`
  else {
    const { at, name } = detachedName(x)
    out += `HEAD detached ${!at || at.new === head ? 'at' : 'from'} ${name}\n`
  }
  if (branch !== null) { const t = trackingText(s, repo, branch); if (t) out += `${t}\n` }
  out += operationText(x)
  if (!head) out += `${out.endsWith('\n\n') ? '' : '\n'}No commits yet\n\n`
  if (st.staged.length) {
    out += `Changes to be committed:\n${busy ? '' : `  (use "git ${head ? 'restore --staged' : 'rm --cached'} <file>..." to unstage)\n`}${
      st.staged.map(c => `\t${labels[c.status]}${c.from ? `${q(c.from)} -> ` : ''}${q(c.path)}\n`).join('')}\n`
  }
  if (wt.conflicts.size) {
    const del = [...wt.conflicts.values()].some(c => !c[2] || !c[3])
    const both = [...wt.conflicts.values()].some(c => !c[2] && !c[3])
    out += `Unmerged paths:\n${busy || !head ? '' : '  (use "git restore --staged <file>..." to unstage)\n'}  (use "git ${both ? 'rm' : del ? 'add/rm' : 'add'} <file>..."${del && !both ? ' as appropriate' : ''} to mark resolution)\n${
      [...wt.conflicts].sort((a, b) => cmp(a[0], b[0])).map(([p, c]) => `\t${unmergedLabel(c)[0]}${q(p)}\n`).join('')}\n`
  }
  if (st.unstaged.length) {
    const del = st.unstaged.some(c => c.status === 'D')
    out += `Changes not staged for commit:\n  (use "git add${del ? '/rm' : ''} <file>..." to update what will be committed)\n  (use "git restore <file>..." to discard changes in working directory)\n${
      st.unstaged.map(c => `\t${labels[c.status]}${q(c.path)}${c.a?.mode === '160000' ? ' (new commits)' : ''}\n`).join('')}\n`
  }
  if (st.untracked.length) out += `Untracked files:\n  (use "git add <file>..." to include in what will be committed)\n${st.untracked.map(p => `\t${q(p)}\n`).join('')}\n`
  if (showIgnored && st.ignored.length) out += `Ignored files:\n  (use "git add -f <file>..." to include in what will be committed)\n${st.ignored.map(p => `\t${q(p)}\n`).join('')}\n`
  if (!st.staged.length) {
    if (st.unstaged.length || wt.conflicts.size) out += 'no changes added to commit (use "git add" and/or "git commit -a")\n'
    else if (st.untracked.length) out += 'nothing added to commit but untracked files present (use "git add" to track)\n'
    else if (!wt.mergeHeads.length || !operationText(x)) out += head ? 'nothing to commit, working tree clean\n' : 'nothing to commit (create/copy files and use "git add" to track)\n'
    else out += ''
  }
  return out
}

export function status(x: Ctx, argv: string[]): number {
  const p = parseArgs('status', argv, 's|short b|branch long porcelain=? ignored u|untracked-files=? v|verbose no-renames')
  const { s, repo, wt } = x
  if (!p.has('short') && !p.has('porcelain')) { x.out(longStatus(x, p.has('ignored'))); return 0 }
  const st = s.status(repo, wt)
  if (p.has('branch')) {
    const b = headBranch(wt), up = b === null ? null : upstreamOf(s, repo, b), uh = up && repo.ref(up.ref), h = headHash(repo, wt)
    let line = b === null ? 'HEAD (no branch)' : h ? b : `No commits yet on ${b}`
    if (up) {
      line += `...${up.short}`
      if (!uh) line += ' [gone]'
      else if (h) { const [a, c] = aheadBehind(s, h, uh); const l = [a && `ahead ${a}`, c && `behind ${c}`].filter(Boolean); if (l.length) line += ` [${l.join(', ')}]` }
    }
    x.out(`## ${line}\n`)
  }
  const rows = new Map<string, [string, string, string?]>()
  for (const c of st.staged) rows.set(c.path, [c.status, ' ', c.from])
  for (const c of st.unstaged) { const r = rows.get(c.path); rows.set(c.path, [r?.[0] ?? ' ', c.status, r?.[2]]) }
  for (const [f, c] of wt.conflicts) { const l = unmergedLabel(c)[1]; rows.set(f, [l[0]!, l[1]!]) }
  const q = (f: string) => { const v = s.quote(repo, p.has('porcelain') ? f : relPath(wt, x.cwd, f)); return v.includes(' ') && !v.startsWith('"') ? `"${v}"` : v }
  for (const [f, r] of [...rows].sort((a, b) => cmp(a[0], b[0]))) x.out(`${r[0]}${r[1]} ${r[2] ? `${q(r[2])} -> ` : ''}${q(f)}\n`)
  for (const f of st.untracked) x.out(`?? ${q(f)}\n`)
  if (p.has('ignored')) for (const f of st.ignored) x.out(`!! ${q(f)}\n`)
  return 0
}

export function add(x: Ctx, argv: string[]): number {
  const p = parseArgs('add', argv, 'A|all u|update f|force n|dry-run v|verbose N|intent-to-add p|patch i|interactive e|edit ignore-errors no-all chmod=')
  const { s, repo, wt } = x
  if (p.has('patch') || p.has('interactive') || p.has('edit')) throw unsupported('интерактивный выбор кусков (git add -p / -i / -e)')
  const specs = [...p.args, ...(p.paths ?? [])]
  const all = p.has('all') || p.has('update')
  if (!specs.length && !all) {
    x.err('Nothing specified, nothing added.\nhint: Maybe you wanted to say \'git add .\'?\nhint: Disable this message with "git config set advice.addEmptyPathspec false"\n')
    return 0
  }
  const work = s.work(wt), ign = s.ignore(repo, wt)
  const ignoredPath = (f: string) => ign.ignored(f, work.get(f)?.mode === '160000')
  const known = (f: string) => wt.index.has(f) || wt.conflicts.has(f)
  const chosen = new Set<string>(), refused: string[] = []
  for (const spec of specs.length ? specs : [null]) {
    const match = spec === null ? () => true : pathMatcher(x, [spec])
    const hits = [...new Set([...work.keys(), ...wt.index.keys(), ...wt.conflicts.keys()])].filter(match)
    if (spec !== null && !hits.length) {
      const full = s.fs.resolve(spec, x.cwd)
      if (!s.fs.isDir(full)) throw fatal(`pathspec '${spec}' did not match any files`)
    }
    const rel = spec === null ? '' : s.fs.resolve(spec, x.cwd).slice(wt.root.length + 1)
    const direct = rel !== '' && hits.length > 0 && !hits.some(known) && (ignoredPath(rel) || ign.ignored(rel, true)) && !p.has('force') && !/[*?]/.test(spec!)
    if (direct) { refused.push(rel); continue }
    for (const f of hits) if (known(f) || p.has('force') || !ignoredPath(f)) chosen.add(f)
  }
  for (const f of [...chosen].sort(cmp)) {
    const e = work.get(f)
    if (p.has('update') && !known(f)) continue
    if (!e && !known(f)) continue
    if (!e && wt.index.get(f)?.mode === '160000' && s.fs.isDir(`${wt.root}/${f}`)) continue
    const old = wt.index.get(f)
    const changed = e ? old?.hash !== e.hash || old.mode !== e.mode || wt.intent.has(f) : true
    if ((p.has('verbose') || p.has('dry-run')) && (changed || wt.conflicts.has(f))) x.out(`${e ? 'add' : 'remove'} '${f}'\n`)
    if (p.has('dry-run')) continue
    if (p.has('intent-to-add')) { if (!old && e) { wt.index.set(f, { mode: e.mode, hash: s.store.blob('') }); wt.intent.add(f) } continue }
    if (e?.mode === '160000' && !old && !s.fs.read(`${wt.root}/.gitmodules`)?.includes(`path = ${f}\n`)) x.err(`warning: adding embedded git repository: ${f}\n`)
    wt.conflicts.delete(f)
    wt.intent.delete(f)
    if (e) wt.index.set(f, e)
    else wt.index.delete(f)
    if (p.val('chmod') && e) wt.index.set(f, { ...e, mode: p.val('chmod') === '+x' ? '100755' : '100644' })
  }
  s.sortIndex(wt)
  if (refused.length) {
    throw new GitError(`The following paths are ignored by one of your .gitignore files:\n${refused.map(r => `${r}\n`).join('')}hint: Use -f if you really want to add them.\nhint: Disable this message with "git config set advice.addIgnoredFile false"`, 1)
  }
  return 0
}

// --- commit ---

/** Запускает хук, если он есть и исполняемый. */
export function hook(x: Ctx, name: string, args: string[] = [], stdin: string | null = null): number {
  const { s, repo } = x
  const dir = s.config(repo, 'core.hooksPath')
  const path = `${dir ? s.fs.resolve(dir, x.wt.root || repo.gitDir) : `${repo.gitDir}/hooks`}/${name}`
  const f = s.fs.files.get(path)
  if (!f) return 0
  if (!f.exec) { x.err(`hint: The '${path.startsWith(`${x.wt.root}/`) ? path.slice(x.wt.root.length + 1) : path}' hook was ignored because it's not set as executable.\nhint: You can disable this warning with \`git config set advice.ignoredHook false\`.\n`); return 0 }
  // Вывод хуков git отправляет в stderr.
  return x.shell(f.data, [path, ...args], x.wt.root || repo.gitDir, { stdin })
}

export interface CommitInput {
  message: string; author?: Person; amend?: boolean; allowEmpty?: boolean; noVerify?: boolean; quiet?: boolean
  /** Дерево вместо индекса: `git commit файл`. */
  files?: Flat; showDate?: boolean; verb?: string; keepComments?: boolean
}

export function unmergedError(x: Ctx, what: string): GitError {
  for (const f of [...x.wt.conflicts.keys()].sort(cmp)) x.out(`U\t${f}\n`)
  return new GitError(`error: ${what} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.`)
}

/** Создаёт коммит из индекса и печатает сводку. Возвращает код завершения. */
export function makeCommit(x: Ctx, c: CommitInput): number {
  const { s, repo, wt } = x
  const head = headHash(repo, wt), old = c.amend && head ? s.store.commit(head) : null
  const index = (): Flat => c.files ?? new Map([...wt.index].filter(([p]) => !wt.intent.has(p)))
  const parents = old ? old.parents : [...(head ? [head] : []), ...wt.mergeHeads]
  s.person(repo)
  if (!c.noVerify && hook(x, 'pre-commit')) return 1
  const before = old ? parents[0] ? s.store.files(parents[0]) : new Map() as Flat : s.store.files(head)
  const tree = s.store.tree(index())
  const empty = tree === s.store.tree(before)
  if (empty && !c.allowEmpty && parents.length < 2) {
    if (old) {
      x.out(longStatus(x).replace(/nothing to commit.*\n$/, 'No changes\n'))
      if (parents.length) { x.err('You asked to amend the most recent commit, but doing so would make\nit empty. You can repeat your command with --allow-empty, or you can\nremove the commit entirely with "git reset HEAD^".\n'); return 1 }
    }
    x.out(longStatus(x))
    return 1
  }
  let message = c.message
  const file = `${wt.gitDir}/COMMIT_EDITMSG`
  s.fs.write(file, message)
  const rel = wt.gitDir.startsWith(`${wt.root}/`) ? file.slice(wt.root.length + 1) : file
  if (hook(x, 'prepare-commit-msg', [rel, 'message'])) return 1
  if (!c.noVerify && hook(x, 'commit-msg', [rel])) return 1
  message = cleanMessage(s.fs.read(file) ?? message, !c.keepComments)
  if (!message) { x.err('Aborting commit due to empty commit message.\n'); return 1 }
  const author = c.author ?? old?.author
  const hash = s.createCommit(repo, tree, parents, message, author)
  const kind = c.verb ?? (old ? 'commit (amend)' : !head ? 'commit (initial)' : wt.mergeHeads.length ? 'commit (merge)' : wt.sequence?.kind === 'cherry-pick' && wt.sequence.current ? 'commit (cherry-pick)' : 'commit')
  s.moveHead(repo, wt, hash, `${kind}: ${subjectOf(message)}`)
  if (c.files) {
    // Остальное, что было в индексе, остаётся подготовленным.
    for (const [p, e] of c.files) if (before.get(p)?.hash !== e.hash) wt.index.set(p, e)
    for (const p of before.keys()) if (!c.files.has(p)) wt.index.delete(p)
    s.sortIndex(wt)
  }
  wt.mergeHeads = []
  wt.mergeMsg = null
  if (wt.sequence && wt.sequence.kind !== 'rebase') {
    wt.sequence.current = null
    if (!wt.sequence.todo.length) wt.sequence = null
  }
  if (!c.quiet) x.out(commitSummary(x, hash, { root: !head, date: !!c.showDate || !!old }))
  hook(x, 'post-commit')
  return 0
}

export function commitSummary(x: Ctx, hash: string, o: { root: boolean; date: boolean }): string {
  const { s, wt } = x, c = s.store.commit(hash)
  const name = (p: Person) => `${p.name} <${p.email}>`
  return `[${headBranch(wt) ?? 'detached HEAD'}${o.root ? ' (root-commit)' : ''} ${s.short(hash)}] ${subjectOf(c.message)}\n${
    name(c.author) !== name(c.committer) ? ` Author: ${name(c.author)}\n` : ''}${o.date ? ` Date: ${formatDate(c.author, 'default', s.clock)}\n` : ''}${
    c.parents.length > 1 ? '' : fastForwardStat(x, s.store.files(c.parents[0] ?? null), s.store.files(hash)).split('\n').filter(l => !/ \| /.test(l)).join('\n')}`
}

/** Текст коммита из -m, -F, heredoc или редактора. */
export function messageFrom(x: Ctx, p: Parsed, fallback: string | null, hint = 'Введите сообщение коммита. Первая строка — заголовок.'): { text: string; edited: boolean } {
  const m = p.opts['message']
  if (m) return { text: m.map(l => l.replace(/\n+$/, '')).join('\n\n') + '\n', edited: false }
  const f = p.val('file')
  if (f !== undefined) {
    const t = f === '-' ? x.stdin : x.s.fs.read(x.s.fs.resolve(f, x.cwd))
    if (t === undefined || t === null) throw fatal(`could not read log file '${f}': No such file or directory`)
    return { text: t, edited: false }
  }
  if (p.has('no-edit') && fallback !== null) return { text: fallback, edited: false }
  if (x.stdin !== null) return { text: x.stdin, edited: true }
  throw new EditorNeeded('message', fallback ?? '', hint)
}

export function commit(x: Ctx, argv: string[]): number {
  const p = parseArgs('commit', argv, 'm|message= F|file= a|all amend no-edit e|edit allow-empty allow-empty-message n|no-verify author= date= fixup= squash= C|reuse-message= c|reedit-message= q|quiet v|verbose s|signoff S|gpg-sign=? p|patch o|only i|include reset-author dry-run no-gpg-sign cleanup=')
  const { s, repo, wt } = x
  if (p.has('patch')) throw unsupported('git commit -p')
  if (p.has('gpg-sign')) throw unsupported('подписи GPG')
  if (repo.bare && !wt.root) throw fatal('this operation must be run in a work tree')
  const head = headHash(repo, wt), seq = wt.sequence
  const amend = p.has('amend')
  if (amend && !head) throw fatal('You have nothing to amend.')
  if (amend && wt.mergeHeads.length) throw fatal('You are in the middle of a merge -- cannot amend.')
  const specs = [...p.args, ...(p.paths ?? [])]
  let files: Flat | undefined
  if (specs.length) {
    if (p.has('all')) throw fatal(`paths '${specs[0]} ...' with -a does not make sense`)
    if (wt.mergeHeads.length) throw fatal('cannot do a partial commit during a merge.')
    const match = pathMatcher(x, specs)
    const hits = [...wt.index.keys()].filter(match)
    for (const spec of specs) if (![...wt.index.keys()].some(pathMatcher(x, [spec]))) throw new GitError(`error: pathspec '${spec}' did not match any file(s) known to git`, 1)
    files = new Map(s.store.files(head))
    for (const f of hits) { const e = s.entry(`${wt.root}/${f}`); if (e) files.set(f, e); else files.delete(f) }
    files = new Map([...files].sort((a, b) => cmp(a[0], b[0])))
  }
  if (p.has('all')) {
    const work = s.work(wt)
    for (const f of [...wt.index.keys(), ...wt.conflicts.keys()]) {
      const e = work.get(f)
      wt.conflicts.delete(f)
      wt.intent.delete(f)
      if (e) wt.index.set(f, e)
      else if (wt.index.get(f)?.mode !== '160000') wt.index.delete(f)
    }
    s.sortIndex(wt)
  }
  if (wt.conflicts.size) throw unmergedError(x, 'Committing')
  const author = (): Person | undefined => {
    const a = p.val('author'), d = p.val('date')
    const reuse = p.val('reuse-message') ?? p.val('reedit-message')
    let who = reuse !== undefined ? s.store.commit(commitOf(x, reuse)).author : undefined
    if (!who && seq?.kind === 'cherry-pick' && seq.current) who = s.store.commit(seq.current).author
    if (amend && p.has('reset-author')) who = s.person(repo)
    if (a !== undefined) {
      const m = /^(.*?)\s*<(.*)>$/.exec(a)
      if (!m) throw fatal(`--author '${a}' is not 'Name <email>' and matches no existing author`)
      who = { ...(amend ? s.store.commit(head!).author : s.person(repo)), name: m[1]!, email: m[2]! }
    }
    if (d !== undefined) {
      const t = Date.parse(/[+Z]/.test(d.slice(10)) ? d : `${d.replace(' ', 'T')}${d.length <= 10 ? 'T00:00:00' : ''}+03:00`)
      if (Number.isNaN(t)) throw fatal(`invalid date format: ${d}`)
      who = { ...(who ?? (amend ? s.store.commit(head!).author : s.person(repo))), time: t / 1000 }
    }
    return who
  }
  let message: string
  const target = p.val('fixup') ?? p.val('squash')
  if (target !== undefined) {
    if (/^(amend|reword):/.test(target)) throw unsupported(`--fixup=${target.split(':')[0]}:`)
    message = `${p.has('fixup') ? 'fixup' : 'squash'}! ${s.subject(commitOf(x, target))}\n${p.opts['message'] ? `\n${p.opts['message'].join('\n\n')}\n` : ''}`
  } else if (p.val('reuse-message') !== undefined) message = s.store.commit(commitOf(x, p.val('reuse-message')!)).message
  else {
    const prepared = wt.mergeMsg
    const st = s.status(repo, wt)
    // Пустой коммит не доходит до редактора.
    if (!amend && !p.has('allow-empty') && !files && !wt.mergeHeads.length && !st.staged.length && !p.opts['message'] && !p.has('file')) { x.out(longStatus(x)); return 1 }
    message = prepared !== null && !p.opts['message'] && !p.has('file') && x.stdin === null ? prepared
      : messageFrom(x, p, amend ? s.store.commit(head!).message : p.val('reedit-message') ? s.store.commit(commitOf(x, p.val('reedit-message')!)).message : null).text
  }
  if (p.has('signoff')) { const me = s.person(repo), line = `Signed-off-by: ${me.name} <${me.email}>\n`; if (!message.includes(line)) message = `${message.trimEnd()}\n\n${line}` }
  const who = author()
  if (p.has('dry-run')) { x.out(longStatus(x)); return 0 }
  if (!cleanMessage(message)) { x.err('Aborting commit due to empty commit message.\n'); return 1 }
  return makeCommit(x, {
    message, amend, allowEmpty: p.has('allow-empty'), noVerify: p.has('no-verify'), quiet: p.has('quiet'),
    keepComments: !!p.opts['message'] || p.has('file') || p.has('no-edit'), ...(who && { author: who }), ...(files && { files }), showDate: p.has('date') || (!!who && p.val('author') === undefined && !(amend && p.has('reset-author'))),
  })
}

// --- rm, mv, clean ---

export function rm(x: Ctx, argv: string[]): number {
  const p = parseArgs('rm', argv, 'cached r|recursive f|force n|dry-run q|quiet ignore-unmatch')
  const { s, repo, wt } = x, specs = [...p.args, ...(p.paths ?? [])]
  if (!specs.length) throw fatal('No pathspec was given. Which files should I remove?')
  const head = s.store.files(headHash(repo, wt)), chosen: string[] = []
  for (const spec of specs) {
    const rel = s.fs.resolve(spec, x.cwd).slice(wt.root.length + 1)
    const hits = [...new Set([...wt.index.keys(), ...wt.conflicts.keys()])].filter(pathMatcher(x, [spec]))
    if (!hits.length) { if (p.has('ignore-unmatch')) continue; throw fatal(`pathspec '${spec}' did not match any files`) }
    if (!p.has('recursive') && !hits.includes(rel) && !/[*?]/.test(spec)) throw fatal(`not removing '${spec}' recursively without -r`)
    chosen.push(...hits)
  }
  const files = [...new Set(chosen)].sort(cmp)
  if (!p.has('force')) {
    const both: string[] = [], staged: string[] = [], local: string[] = []
    for (const f of files) {
      if (wt.conflicts.has(f)) continue
      const i = wt.index.get(f)!, w = s.entry(`${wt.root}/${f}`), h = head.get(f)
      const di = i.hash !== h?.hash, dw = !!w && w.hash !== i.hash
      if (di && dw) both.push(f)
      else if (!p.has('cached')) { if (di) staged.push(f); else if (dw) local.push(f) }
    }
    const say = (l: string[], text: string, hint: string) => l.length ? `error: the following file${l.length > 1 ? 's have' : ' has'} ${text}:\n${l.map(f => `    ${f}\n`).join('')}${hint}\n` : ''
    const msg = say(both, 'staged content different from both the\nfile and the HEAD', '(use -f to force removal)') + say(staged, 'changes staged in the index', '(use --cached to keep the file, or -f to force removal)') + say(local, 'local modifications', '(use --cached to keep the file, or -f to force removal)')
    if (msg) throw new GitError(msg.trimEnd(), 1)
  }
  for (const f of files) {
    if (!p.has('quiet')) x.out(`rm '${f}'\n`)
    if (p.has('dry-run')) continue
    wt.index.delete(f)
    wt.conflicts.delete(f)
    wt.intent.delete(f)
    if (!p.has('cached')) s.materialize(wt, f, undefined)
  }
  return 0
}

export function mv(x: Ctx, argv: string[]): number {
  const p = parseArgs('mv', argv, 'f|force n|dry-run v|verbose k')
  const { s, wt } = x, args = [...p.args, ...(p.paths ?? [])]
  if (args.length < 2) throw new GitError('usage: git mv [-v] [-f] [-n] [-k] <source> <destination>', 129)
  const dest = s.fs.resolve(args.at(-1)!, x.cwd), toDir = s.fs.isDir(dest)
  if (args.length > 2 && !toDir) throw fatal(`destination '${args.at(-1)}' is not a directory`)
  for (const a of args.slice(0, -1)) {
    const from = s.fs.resolve(a, x.cwd), to = toDir ? `${dest}/${basename(from)}` : dest
    const rf = from.slice(wt.root.length + 1), rt = to.slice(wt.root.length + 1)
    const fail = (why: string) => fatal(`${why}, source=${rf}, destination=${rt}`)
    if (!s.fs.exists(from)) throw fail('bad source')
    const tracked = [...wt.index.keys()].filter(f => inside(f, rf))
    if (!tracked.length) throw fail(s.fs.isDir(from) ? 'source directory is empty' : 'not under version control')
    if (s.fs.isFile(to) && !p.has('force')) throw fail('destination exists')
    if (!s.fs.isDir(dirname(to))) throw fatal(`renaming '${rf}' failed: No such file or directory`)
    if (p.has('verbose') || p.has('dry-run')) x.out(`${p.has('dry-run') ? `Checking rename of '${rf}' to '${rt}'\n` : ''}Renaming ${rf} to ${rt}\n`)
    if (p.has('dry-run')) continue
    if (s.fs.isFile(to)) s.fs.remove(to)
    s.fs.move(from, to)
    for (const f of tracked) { const e = wt.index.get(f)!; wt.index.delete(f); wt.index.set(rt + f.slice(rf.length), e) }
    s.sortIndex(wt)
  }
  return 0
}

export function clean(x: Ctx, argv: string[]): number {
  const p = parseArgs('clean', argv, 'f|force d n|dry-run x X q|quiet i|interactive e|exclude=')
  const { s, repo, wt } = x
  if (p.has('interactive')) throw unsupported('git clean -i')
  if (!p.has('force') && !p.has('dry-run') && s.configBool(repo, 'clean.requireForce') !== false) throw fatal('clean.requireForce is true and -f not given: refusing to clean')
  const st = s.status(repo, wt), match = pathMatcher(x, [...p.args, ...(p.paths ?? [])].length ? [...p.args, ...(p.paths ?? [])] : ['.'])
  const list = [...(p.has('X') ? [] : st.untracked), ...(p.has('x') || p.has('X') ? st.ignored : [])].sort(cmp)
  const exclude = (p.opts['exclude'] ?? []).map(g => globToRegExp(g))
  for (const f of list) {
    const path = f.replace(/\/$/, ''), dir = f.endsWith('/')
    if (!match(path) || exclude.some(e => e.test(path) || e.test(basename(path)))) continue
    if (dir && !p.has('d')) continue
    const ign = s.ignore(repo, wt)
    const keep = dir && !p.has('x') && !p.has('X') ? [...st.work.keys()].filter(k => inside(k, path) && ign.ignored(k)) : []
    if (dir && st.work.get(path)?.mode === '160000') { x.out(`${p.has('dry-run') ? 'Would skip' : 'Skipping'} repository ${f}\n`); continue }
    const names = keep.length ? [...st.work.keys()].filter(k => inside(k, path) && !keep.includes(k)) : [f]
    for (const n of names) {
      if (!p.has('quiet') || p.has('dry-run')) x.out(`${p.has('dry-run') ? 'Would remove' : 'Removing'} ${s.quote(repo, relPath(wt, x.cwd, n))}\n`)
      if (!p.has('dry-run')) s.fs.remove(`${wt.root}/${n.replace(/\/$/, '')}`)
    }
  }
  return 0
}

// --- restore, reset ---

export function checkoutStage(x: Ctx, specs: string[], side: 2 | 3): void {
  const { s, wt } = x, match = pathMatcher(x, specs)
  const hits = [...wt.conflicts.keys()].filter(match)
  const plain = [...wt.index.keys()].filter(match)
  if (!hits.length && !plain.length) throw new GitError(`error: pathspec '${specs[0]}' did not match any file(s) known to git`, 1)
  for (const f of hits) {
    const e = wt.conflicts.get(f)![side]
    if (!e) throw new GitError(`error: path '${f}' does not have ${side === 2 ? 'our' : 'their'} version`, 1)
    s.materialize(wt, f, e)
  }
  for (const f of plain) s.materialize(wt, f, wt.index.get(f))
}

/** Берёт пути из дерева (или индекса) в индекс и/или рабочую папку. */
export function restorePaths(x: Ctx, specs: string[], from: Flat | null, index: boolean, work: boolean, overlay: boolean): number {
  const { s, wt } = x, source = from ?? wt.index
  const names = new Set<string>()
  for (const spec of specs) {
    const match = pathMatcher(x, [spec])
    const hits = [...new Set([...source.keys(), ...wt.conflicts.keys(), ...(overlay ? [] : wt.index.keys())])].filter(match)
    if (!hits.length) throw new GitError(`error: pathspec '${spec}' did not match any file(s) known to git`, 1)
    hits.forEach(h => names.add(h))
  }
  const bad = from ? [] : [...names].filter(n => wt.conflicts.has(n))
  if (bad.length) throw new GitError(bad.map(n => `error: path '${n}' is unmerged`).join('\n'), 1)
  let n = 0
  for (const f of names) {
    const e = source.get(f)
    if (!e && overlay) continue
    if (work) { const w = s.entry(`${wt.root}/${f}`); if (w?.hash !== e?.hash || w?.mode !== e?.mode) n++; s.materialize(wt, f, e) }
    if (index) { wt.conflicts.delete(f); wt.intent.delete(f); if (e) wt.index.set(f, e); else wt.index.delete(f) }
  }
  s.sortIndex(wt)
  return n
}

export function restore(x: Ctx, argv: string[]): number {
  const p = parseArgs('restore', argv, 'S|staged W|worktree s|source= ours theirs p|patch m|merge q|quiet')
  if (p.has('patch')) throw unsupported('git restore -p')
  if (p.has('merge')) throw unsupported('git restore --merge')
  const specs = [...p.args, ...(p.paths ?? [])]
  if (!specs.length) throw fatal('you must specify path(s) to restore')
  if (p.has('ours') || p.has('theirs')) { checkoutStage(x, specs, p.has('ours') ? 2 : 3); return 0 }
  const staged = p.has('staged'), source = p.val('source')
  const from = source !== undefined ? x.s.store.files(commitOf(x, source, () => fatal(`could not resolve ${source}`))) : staged ? x.s.store.files(headHash(x.repo, x.wt)) : null
  restorePaths(x, specs, from, staged, p.has('worktree') || !staged, false)
  return 0
}

export function clearOperation(wt: Worktree): void {
  wt.mergeHeads = []
  wt.mergeMsg = null
  if (wt.sequence?.kind !== 'rebase') wt.sequence = null
}

export function reset(x: Ctx, argv: string[]): number {
  const p = parseArgs('reset', argv, 'soft mixed hard merge keep q|quiet p|patch N|intent-to-add')
  const { s, repo, wt } = x
  if (p.has('patch')) throw unsupported('git reset -p')
  if (p.has('merge') || p.has('keep')) throw unsupported('git reset --merge / --keep')
  const args = [...p.args]
  let target = 'HEAD'
  const specs = [...(p.paths ?? [])]
  if (args.length && resolve(x, args[0]!)) target = args.shift()!
  else if (args.length && !p.paths && !s.fs.exists(s.fs.resolve(args[0]!, x.cwd)) && ![...wt.index.keys()].some(pathMatcher(x, [args[0]!]))) throw fatal(`ambiguous argument '${args[0]}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`)
  specs.push(...args)
  const head = headHash(repo, wt), hash = head || target !== 'HEAD' ? commitOf(x, target) : null
  const files = s.store.files(hash)
  const unstaged = () => {
    if (p.has('quiet')) return
    const l = s.status(repo, wt).unstaged
    if (l.length) x.out(`Unstaged changes after reset:\n${l.map(c => `${c.status}\t${s.quote(repo, c.path)}\n`).join('')}`)
  }
  if (specs.length) {
    if (p.has('soft') || p.has('hard')) throw fatal(`Cannot do ${p.has('soft') ? 'soft' : 'hard'} reset with paths.`)
    const match = pathMatcher(x, specs)
    for (const f of [...new Set([...wt.index.keys(), ...wt.conflicts.keys(), ...files.keys()])].filter(match)) {
      const e = files.get(f)
      wt.conflicts.delete(f)
      wt.intent.delete(f)
      if (e) wt.index.set(f, e)
      else wt.index.delete(f)
    }
    s.sortIndex(wt)
    unstaged()
    return 0
  }
  if (p.has('soft')) {
    if (wt.conflicts.size || wt.mergeHeads.length) throw fatal('Cannot do a soft reset in the middle of a merge.')
  } else if (p.has('hard')) s.switchTree(repo, wt, s.store.files(head), files, 'checkout', true)
  else { wt.index = new Map(files); wt.conflicts.clear(); wt.intent.clear() }
  if (hash) {
    wt.origHead = head
    s.moveHead(repo, wt, hash, `reset: moving to ${target}`)
  }
  if (!p.has('soft')) clearOperation(wt)
  if (p.has('hard')) { if (!p.has('quiet') && hash) x.out(`HEAD is now at ${s.short(hash)} ${s.subject(hash)}\n`) } else if (!p.has('soft')) unstaged()
  return 0
}

// --- stash ---

const stashLog = (repo: Repo) => repo.logs.get('refs/stash') ?? []
function stashAt(x: Ctx, arg: string | undefined): { hash: string; n: number } {
  const log = stashLog(x.repo)
  if (!log.length) throw new GitError('No stash entries found.', 1)
  const m = /^(?:(?:refs\/)?stash@\{(\d+)\}|(\d+)|stash)$/.exec(arg ?? '0')
  if (!m) throw fatal(`'${arg}' is not a stash-like commit`)
  const n = Number(m[1] ?? m[2] ?? 0), e = log[log.length - 1 - n]
  if (!e) throw fatal(`log for 'refs/stash' only has ${log.length} entries`)
  return { hash: e.new, n }
}
function dropStash(x: Ctx, n: number): void {
  const log = stashLog(x.repo)
  log.splice(log.length - 1 - n, 1)
  if (log.length) x.repo.refs.set('refs/stash', log.at(-1)!.new)
  else x.s.deleteRef(x.repo, 'refs/stash')
}

/** Создаёт коммиты stash. Возвращает null, если прятать нечего. */
export function createStash(x: Ctx, message: string | null, untracked: 'no' | 'yes' | 'all', match: ((p: string) => boolean) | null): string | null {
  const { s, repo, wt } = x, head = headHash(repo, wt)
  if (!head) throw new GitError('You do not have the initial commit yet', 1)
  if (wt.conflicts.size) throw new GitError(`${[...wt.conflicts.keys()].map(f => `${f}: needs merge\n`).join('')}error: could not write index`, 1)
  const st = s.status(repo, wt), m = match ?? (() => true)
  const extra = untracked === 'no' ? [] : [...st.work].filter(([f]) => !wt.index.has(f) && m(f) && (untracked === 'all' || !s.ignore(repo, wt).ignored(f)))
  if (![...st.staged, ...st.unstaged].some(c => m(c.path)) && !extra.length) return null
  const base = `${headBranch(wt) ?? '(no branch)'}: ${s.short(head)} ${s.subject(head)}`
  const files = s.store.files(head)
  const index = match ? new Map([...files].filter(([f]) => !m(f)).concat([...wt.index].filter(([f]) => m(f)))) : wt.index
  const i = s.createCommit(repo, s.store.tree(index), [head], `index on ${base}\n`)
  const u = extra.length ? s.createCommit(repo, s.store.tree(new Map(extra)), [], `untracked files on ${base}\n`) : null
  const work: Flat = new Map(index)
  for (const f of [...index.keys()]) { if (!m(f) || index.get(f)?.mode === '160000') continue; const e = st.work.get(f); if (e) work.set(f, e); else work.delete(f) }
  return s.createCommit(repo, s.store.tree(new Map([...work].sort((a, b) => cmp(a[0], b[0])))), [head, i, ...(u ? [u] : [])], message === null ? `WIP on ${base}` : `On ${headBranch(wt) ?? '(no branch)'}: ${message}`)
}

export function applyStash(x: Ctx, hash: string, restoreIndex: boolean, quiet = false): boolean {
  const { s, repo, wt } = x, c = s.store.commit(hash)
  if (wt.conflicts.size) throw new GitError(`${[...wt.conflicts.keys()].map(f => `${f}: needs merge\n`).join('')}error: could not write index`, 1)
  const [base, i, u] = c.parents as [string, string, string?]
  const before = new Map(wt.index)
  const m: MergeResult = s.mergeTrees(s.store.files(base), before, s.store.files(hash), { ours: 'Updated upstream', theirs: 'Stashed changes', base: 'Stash base' })
  const extra = u ? s.store.files(u) : new Map() as Flat
  for (const f of extra.keys()) if (s.fs.exists(`${wt.root}/${f}`)) throw new GitError(`${f} already exists, no checkout\nerror: could not restore untracked files from stash`, 1)
  let staged: Flat | null = null
  if (restoreIndex) {
    const r = s.mergeTrees(s.store.files(base), before, s.store.files(i), { ours: 'Updated upstream', theirs: 'Stashed changes' })
    if (r.conflicts.size) throw new GitError('error: conflicts in index. Try without --index.', 1)
    staged = r.files
    const head = headHash(repo, wt)
    if (head) s.logHead(repo, wt, head, head, 'reset: moving to HEAD')
  }
  s.applyMerge(repo, wt, before, m)
  if (u && s.store.commit(hash).tree === s.store.commit(base).tree && !quiet) x.out('Already up to date.\n')
  for (const t of m.messages) x.out(`${t}\n`)
  for (const [f, e] of extra) s.materialize(wt, f, e)
  if (!m.conflicts.size) {
    // Без --index в индексе остаются только новые файлы.
    const next: Flat = staged ?? new Map(before)
    if (!staged) for (const [f, e] of wt.index) if (!before.has(f) && !s.store.files(base).has(f)) next.set(f, e)
    if (!staged) for (const f of before.keys()) if (!wt.index.has(f) && !s.store.files(base).has(f)) next.delete(f)
    wt.index = next
    s.sortIndex(wt)
  }
  if (!quiet) x.out(longStatus(x))
  return !m.conflicts.size
}

export function stash(x: Ctx, argv: string[]): number {
  const { s, repo, wt } = x
  const sub = argv[0] && !argv[0].startsWith('-') ? argv[0] : 'push', rest = sub === argv[0] ? argv.slice(1) : argv
  if (sub === 'push' || sub === 'save') {
    const p = parseArgs(`stash ${sub}`, rest, 'm|message= u|include-untracked a|all k|keep-index no-keep-index S|staged p|patch q|quiet')
    if (p.has('patch') || p.has('staged')) throw unsupported('git stash -p / --staged')
    const specs = sub === 'save' ? [] : [...p.args, ...(p.paths ?? [])]
    const match = specs.length ? pathMatcher(x, specs) : null
    for (const spec of specs) if (![...wt.index.keys(), ...(p.has('include-untracked') ? s.work(wt).keys() : [])].some(pathMatcher(x, [spec]))) throw new GitError(`error: pathspec ':(prefix:0)${spec}' did not match any file(s) known to git\nDid you forget to 'git add'?`, 1)
    const message = p.val('message') ?? (sub === 'save' && p.args.length ? p.args.join(' ') : null)
    const hash = createStash(x, message, p.has('all') ? 'all' : p.has('include-untracked') ? 'yes' : 'no', match)
    if (!hash) { x.out('No local changes to save\n'); return 0 }
    const c = s.store.commit(hash), head = c.parents[0]!
    s.setRef(repo, 'refs/stash', hash, subjectOf(c.message))
    const files = s.store.files(head), u = c.parents[2]
    if (u) for (const f of s.store.files(u).keys()) s.materialize(wt, f, undefined)
    const target: Flat = p.has('keep-index') ? new Map(s.store.files(c.parents[1]!)) : match ? new Map([...wt.index].filter(([f]) => !match(f)).concat([...files].filter(([f]) => match(f)))) : files
    if (match) {
      for (const f of new Set([...wt.index.keys(), ...files.keys()])) {
        if (!match(f)) continue
        const e = target.get(f)
        s.materialize(wt, f, e)
        if (e) wt.index.set(f, e)
        else wt.index.delete(f)
      }
      s.sortIndex(wt)
    } else { s.switchTree(repo, wt, files, target, 'checkout', true); s.logHead(repo, wt, head, head, 'reset: moving to HEAD') }
    if (!p.has('quiet')) x.out(`Saved working directory and index state ${subjectOf(c.message)}\n`)
    return 0
  }
  if (sub === 'list') {
    const log = stashLog(repo)
    log.toReversed().forEach((e, i) => { x.out(`stash@{${i}}: ${e.message}\n`) })
    return 0
  }
  if (sub === 'show') {
    const p = parseArgs('stash show', rest, `u|include-untracked ${DIFF_SPEC}`), { hash } = stashAt(x, p.args[0]), c = s.store.commit(hash)
    const o = diffOptions(p)
    const own: Flat = new Map(s.store.files(hash))
    if (p.has('include-untracked') && c.parents[2]) for (const [f, e] of s.store.files(c.parents[2])) own.set(f, e)
    x.out(renderDiff(sourceOf(x), compareFiles(s.store, s.store.files(c.parents[0]!), own), Object.values(o).some(v => v === true) ? o : { stat: true }))
    return 0
  }
  if (sub === 'apply' || sub === 'pop') {
    const p = parseArgs(`stash ${sub}`, rest, 'index q|quiet'), { hash, n } = stashAt(x, p.args[0])
    const ok = applyStash(x, hash, p.has('index'), p.has('quiet'))
    if (sub === 'pop') {
      if (ok) { dropStash(x, n); if (!p.has('quiet')) x.out(`Dropped ${p.args[0]?.includes('@') ? p.args[0] : `refs/stash@{${n}}`} (${hash})\n`) } else x.out('The stash entry is kept in case you need it again.\n')
    }
    return ok ? 0 : 1
  }
  if (sub === 'drop') {
    const p = parseArgs('stash drop', rest, 'q|quiet'), { hash, n } = stashAt(x, p.args[0])
    dropStash(x, n)
    x.out(`Dropped ${p.args[0]?.includes('@') ? p.args[0] : `refs/stash@{${n}}`} (${hash})\n`)
    return 0
  }
  if (sub === 'clear') { s.deleteRef(repo, 'refs/stash'); return 0 }
  if (sub === 'branch') {
    const name = rest[0]
    if (!name) throw new GitError('No branch name specified', 1)
    const { hash, n } = stashAt(x, rest[1])
    if (repo.refs.has(`refs/heads/${name}`)) throw fatal(`a branch named '${name}' already exists`)
    const base = s.store.commit(hash).parents[0]!, cur = headBranch(wt) ?? headHash(repo, wt)!
    s.switchTree(repo, wt, s.store.files(headHash(repo, wt)), s.store.files(base), 'checkout')
    s.setRef(repo, `refs/heads/${name}`, base, `branch: Created from ${base}`)
    s.attach(repo, wt, `ref: refs/heads/${name}`, `checkout: moving from ${cur} to ${name}`)
    x.err(`Switched to a new branch '${name}'\n`)
    if (!applyStash(x, hash, true)) return 1
    dropStash(x, n)
    x.out(`Dropped refs/stash@{${n}} (${hash})\n`)
    return 0
  }
  throw unsupported(`git stash ${sub}`)
}

// --- tag ---

export function checkRefName(name: string, what: string): void {
  if (!name || /[\s~^:?*[\\]|\.\.|^[-/.]|\/$|\.lock$|@\{|\/\/|\.$|^@$|\/\./.test(name)) throw fatal(`'${name}' is not a valid ${what} name${what === 'tag' ? '.' : ''}`)
}

const versionCompare = (a: string, b: string): number => {
  const x = a.match(/\d+|\D+/g) ?? [], y = b.match(/\d+|\D+/g) ?? []
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const p = x[i], q = y[i]
    if (p === undefined || q === undefined) return x.length - y.length
    if (p === q) continue
    return /^\d/.test(p) && /^\d/.test(q) ? Number(p) - Number(q) || cmp(p, q) : cmp(p, q)
  }
  return 0
}
export function sortRefs(x: Ctx, refs: string[], key: string | undefined): string[] {
  if (!key) return refs
  const desc = key.startsWith('-'), k = key.replace(/^-/, '')
  const time = (r: string) => { const o = x.s.store.map.get(x.repo.ref(r)!)!; return o.type === 'tag' ? o.tagger.time : x.s.store.commit(x.s.store.peel(x.repo.ref(r)!)).committer.time }
  const by = k === 'refname' ? cmp : /^(v|version):refname$/.test(k) ? versionCompare : /^(creator|committer|author|tagger)date$/.test(k) ? (a: string, b: string) => time(a) - time(b) : null
  if (!by) throw unsupported(`--sort=${key}`)
  return [...refs].sort((a, b) => (desc ? -1 : 1) * by(a, b) || cmp(a, b))
}

export function tag(x: Ctx, argv: string[]): number {
  const p = parseArgs('tag', argv, 'a|annotate m|message= F|file= d|delete l|list n=? f|force sort= contains= merged= points-at= s|sign v|verify format=', 'lines')
  const { s, repo } = x
  if (p.has('sign') || p.has('verify')) throw unsupported('подписи GPG')
  if (p.has('delete')) {
    let code = 0
    for (const t of p.args) {
      const h = repo.refs.get(`refs/tags/${t}`)
      if (!h) { x.err(`error: tag '${t}' not found.\n`); code = 1; continue }
      s.deleteRef(repo, `refs/tags/${t}`)
      x.out(`Deleted tag '${t}' (was ${s.short(h)})\n`)
    }
    return code
  }
  if (p.has('list') || p.has('contains') || p.has('merged') || p.has('points-at') || p.has('n') || p.has('sort') || !p.args.length) {
    let refs = repo.list('refs/tags/')
    const res = p.args.map(g => globToRegExp(g, false))
    if (res.length) refs = refs.filter(r => res.some(g => g.test(r.slice(10))))
    const at = (r: string) => s.store.peel(repo.ref(r)!)
    if (p.val('contains') !== undefined) { const c = commitOf(x, p.val('contains')!); refs = refs.filter(r => s.isAncestor(c, at(r))) }
    if (p.val('merged') !== undefined) { const c = commitOf(x, p.val('merged')!); refs = refs.filter(r => s.isAncestor(at(r), c)) }
    if (p.val('points-at') !== undefined) { const c = commitOf(x, p.val('points-at')!); refs = refs.filter(r => at(r) === c) }
    for (const r of sortRefs(x, refs, p.val('sort') ?? s.config(repo, 'tag.sort'))) {
      const o = s.store.map.get(repo.ref(r)!)!
      const text = o.type === 'tag' || o.type === 'commit' ? o.message : ''
      const n = Number(p.val('n') || 1)
      x.out(p.has('n') ? `${r.slice(10).padEnd(15)} ${text.trimEnd().split('\n').slice(0, n).map((l, i) => i ? `    ${l}` : l).join('\n')}\n` : `${r.slice(10)}\n`)
    }
    return 0
  }
  const [name, target = 'HEAD'] = p.args as [string, string?]
  checkRefName(name, 'tag')
  const ref = `refs/tags/${name}`, old = repo.refs.get(ref)
  if (old && !p.has('force')) throw fatal(`tag '${name}' already exists`)
  const object = resolve(x, target)
  if (!object) throw fatal(target === 'HEAD' ? "Failed to resolve 'HEAD' as a valid ref." : `Failed to resolve '${target}' as a valid ref.`)
  let hash = object
  if (p.has('annotate') || p.has('message') || p.has('file')) {
    const message = cleanMessage(messageFrom(x, p, null, 'Введите сообщение аннотированного тега.').text, !p.has('message'))
    if (!message && !p.has('message')) throw fatal('no tag message?')
    hash = s.store.put({ type: 'tag', object, objectType: s.store.map.get(object)!.type, tag: name, tagger: s.person(repo), message })
  }
  repo.refs.set(ref, hash)
  if (old && old !== hash) x.out(`Updated tag '${name}' (was ${s.short(old)})\n`)
  return 0
}

export type { FileChange }
export { fullRef, headRef }
