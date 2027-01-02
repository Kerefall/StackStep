// Ветки, переключение, слияние, rebase, cherry-pick, revert, bisect.
import { checkRefName, checkoutStage, clearOperation, commitSummary, createStash, applyStash, hook, longStatus, makeCommit, messageFrom, restorePaths, sortRefs, trackingText, aheadBehind, detachedName, unmergedError } from './basic.ts'
import { parseArgs, type Ctx, type Parsed } from './context.ts'
import { GitError, compareFiles, fatal, headBranch, headHash, headRef, shortRef, unsupported, type Flat, type PickState, type RebaseState, type TodoItem } from './repo.ts'
import { badRev, commitOf, fullRef, previousBranch, resolve, upstreamOf, walk } from './revs.ts'
import { fastForwardStat } from './show.ts'
import { EditorNeeded, cleanMessage, subjectOf, type MergeResult } from './state.ts'
import { cmp, globToRegExp } from './util.ts'

// --- branch ---

/** Где ещё открыта ветка: рабочее дерево, кроме текущего. */
const usedBy = (x: Ctx, branch: string, self = true) => x.repo.trees.find(t => (self || t !== x.wt) && t.head === `ref: refs/heads/${branch}` && !(x.repo.bare && t === x.repo.main))

export function setUpstream(x: Ctx, branch: string, target: string): void {
  const { repo } = x
  const ref = fullRef(repo, target)
  if (!ref) throw fatal(`the requested upstream branch '${target}' does not exist\nhint:\nhint: If you are planning on basing your work on an upstream\nhint: branch that already exists at the remote, you may need to\nhint: run "git fetch" to retrieve it.\nhint:\nhint: If you are planning to push out a new local branch that\nhint: will track its remote counterpart, you may want to use\nhint: "git push -u" to set the upstream config as you push.\nhint: Disable this message with "git config set advice.setUpstreamFailure false"`)
  const r = /^refs\/remotes\/([^/]+)\/(.+)$/.exec(ref)
  repo.config.set(`branch.${branch}.remote`, r ? r[1]! : '.')
  repo.config.set(`branch.${branch}.merge`, r ? `refs/heads/${r[2]}` : ref)
  x.out(`branch '${branch}' set up to track '${shortRef(ref)}'.\n`)
}

export function branch(x: Ctx, argv: string[]): number {
  const p = parseArgs('branch', argv, 'a|all r|remotes v|verbose d|delete D m|move M c|copy C f|force u|set-upstream-to= unset-upstream t|track=? no-track show-current l|list merged=? no-merged=? contains= no-contains= sort= q|quiet points-at= format= edit-description column=? no-column')
  const { s, repo, wt } = x, cur = headBranch(wt), head = headHash(repo, wt)
  if (p.has('format') || p.has('edit-description')) throw unsupported('git branch --format / --edit-description')
  if (p.has('show-current')) { if (cur !== null) x.out(`${cur}\n`); return 0 }
  if (p.has('delete') || p.has('D')) {
    let code = 0
    if (!p.args.length) throw fatal('branch name required')
    for (const name of p.args) {
      const ref = p.has('remotes') ? `refs/remotes/${name}` : `refs/heads/${name}`, h = repo.refs.get(ref)
      const t = p.has('remotes') ? undefined : usedBy(x, name)
      if (t) { x.err(`error: cannot delete branch '${name}' used by worktree at '${t.root}'\n`); code = 1; continue }
      if (!h) { x.err(`error: ${p.has('remotes') ? 'remote-tracking ' : ''}branch '${name}' not found\n`); code = 1; continue }
      if (!p.has('D') && !p.has('force') && !p.has('remotes')) {
        const up = upstreamOf(s, repo, name), uh = up && repo.ref(up.ref), against = uh ?? head
        if (!against || !s.isAncestor(h, against)) {
          x.err(`error: the branch '${name}' is not fully merged\nhint: If you are sure you want to delete it, run 'git branch -D ${name}'\nhint: Disable this message with "git config set advice.forceDeleteBranch false"\n`)
          code = 1
          continue
        }
        if (uh && head && !s.isAncestor(h, head)) x.err(`warning: deleting branch '${name}' that has been merged to\n         '${up.ref}', but not yet merged to HEAD\n`)
      }
      s.deleteRef(repo, ref)
      if (!p.has('remotes')) repo.config.removeSection('branch', name)
      if (!p.has('quiet')) x.out(`Deleted ${p.has('remotes') ? 'remote-tracking ' : ''}branch ${name} (was ${s.short(h)}).\n`)
    }
    return code
  }
  if (p.has('move') || p.has('M') || p.has('copy') || p.has('C')) {
    const copy = p.has('copy') || p.has('C')
    const [from, to] = p.args.length > 1 ? p.args as [string, string] : [cur, p.args[0]]
    if (!to) throw fatal('branch name required')
    if (from === null) throw fatal('cannot rename the current branch while not on any')
    checkRefName(to, 'branch')
    const a = `refs/heads/${from}`, b = `refs/heads/${to}`, h = repo.refs.get(a)
    if (!h && from !== cur) throw fatal(`no branch named '${from}'`)
    if (repo.refs.has(b) && from !== to && !p.has('M') && !p.has('C') && !p.has('force')) throw fatal(`a branch named '${to}' already exists`)
    if (from === to) return 0
    if (h) {
      const log = repo.logs.get(a) ?? []
      if (!copy) { repo.refs.delete(a); repo.logs.delete(a) }
      repo.refs.set(b, h)
      repo.logs.set(b, [...log])
      s.logRef(repo, b, h, h, `Branch: ${copy ? 'copied' : 'renamed'} ${a} to ${b}`)
    }
    for (const sec of [...repo.config.sections]) {
      if (sec.name !== 'branch' || sec.sub !== from) continue
      if (copy) repo.config.sections.push({ name: 'branch', sub: to, items: sec.items.map(([k, v]) => [k, v]) })
      else sec.sub = to
    }
    if (!copy) for (const t of repo.trees) if (t.head === `ref: ${a}`) { t.head = `ref: ${b}`; if (h) s.logHead(repo, t, h, h, `Branch: renamed ${a} to ${b}`) }
    return 0
  }
  if (p.has('set-upstream-to')) {
    const b = p.args[0] ?? cur
    if (b === null) throw fatal('could not set upstream of HEAD to ' + p.val('set-upstream-to') + ' when it does not point to any branch')
    if (!repo.refs.has(`refs/heads/${b}`)) throw fatal(`branch '${b}' does not exist`)
    setUpstream(x, b, p.val('set-upstream-to')!)
    return 0
  }
  if (p.has('unset-upstream')) {
    const b = p.args[0] ?? cur!
    if (!s.config(repo, `branch.${b}.merge`)) throw fatal(`branch '${b}' has no upstream information`)
    repo.config.removeSection('branch', b)
    return 0
  }
  const listing = ['all', 'remotes', 'list', 'merged', 'no-merged', 'contains', 'no-contains', 'sort', 'points-at'].some(k => p.has(k)) || (p.has('verbose') && !p.args.length)
  if (p.args.length && !listing) {
    const [name, start = 'HEAD'] = p.args as [string, string?]
    checkRefName(name, 'branch')
    const ref = `refs/heads/${name}`
    if (repo.refs.has(ref) && !p.has('force')) throw fatal(`a branch named '${name}' already exists`)
    const t = repo.refs.has(ref) ? usedBy(x, name) : undefined
    if (t) throw fatal(`cannot force update the branch '${name}' used by worktree at '${t.root}'`)
    if (!head && start === 'HEAD') throw fatal(`not a valid object name: '${cur}'`)
    const h = commitOf(x, start, () => fatal(`not a valid object name: '${start}'`))
    s.setRef(repo, ref, h, `branch: Created from ${start === 'HEAD' ? cur ?? 'HEAD' : start}`)
    autoTrack(x, name, start, p.has('track'), p.has('no-track'))
    return 0
  }
  const value = (k: string) => p.val(k) || (p.args.length && !p.has('list') && resolve(x, p.args[0]!) ? p.args.shift()! : 'HEAD')
  const conditions: ((h: string) => boolean)[] = []
  if (p.has('merged')) { const c = commitOf(x, value('merged'), () => new GitError('error: malformed object name', 129)); conditions.push(h => s.isAncestor(h, c)) }
  if (p.has('no-merged')) { const c = commitOf(x, value('no-merged'), () => new GitError('error: malformed object name', 129)); conditions.push(h => !s.isAncestor(h, c)) }
  if (p.has('contains')) { const c = commitOf(x, p.val('contains')!, () => new GitError(`error: malformed object name ${p.val('contains')}`, 129)); conditions.push(h => s.isAncestor(c, h)) }
  if (p.has('no-contains')) { const c = commitOf(x, p.val('no-contains')!); conditions.push(h => !s.isAncestor(c, h)) }
  if (p.has('points-at')) { const c = commitOf(x, p.val('points-at')!); conditions.push(h => h === c) }
  const globs = p.args.map(g => globToRegExp(g, false))
  const pick = (prefix: string) => sortRefs(x, repo.list(prefix), p.val('sort') ?? s.config(repo, 'branch.sort')).filter(r => conditions.every(c => c(repo.ref(r)!)) && (!globs.length || globs.some(g => g.test(shortRef(r)))))
  const rows: { mark: string; name: string; ref: string; h: string }[] = []
  if (cur === null && head && !p.has('remotes') && !globs.length && conditions.every(c => c(head))) {
    const seq = wt.sequence
    const { at, name } = detachedName(x)
    rows.push({ mark: '*', name: seq?.kind === 'rebase' && seq.headName ? `(no branch, rebasing ${shortRef(seq.headName)})` : wt.bisect ? `(no branch, bisect started on ${wt.bisect.start})` : `(HEAD detached ${at?.new === head ? 'at' : 'from'} ${name})`, ref: '', h: head })
  }
  if (!p.has('remotes')) for (const r of pick('refs/heads/')) rows.push({ mark: r === headRef(wt) ? '*' : usedBy(x, shortRef(r), false) ? '+' : ' ', name: shortRef(r), ref: r, h: repo.refs.get(r)! })
  if (p.has('remotes') || p.has('all')) for (const r of pick('refs/remotes/')) rows.push({ mark: ' ', name: p.has('all') ? r.slice(5) : shortRef(r), ref: r, h: repo.ref(r)! })
  const width = Math.max(0, ...rows.map(r => [...r.name].length)), verbose = p.opts['verbose']?.length ?? 0
  for (const r of rows) {
    const sym = repo.symrefs.get(r.ref)
    if (!verbose) { x.out(`${r.mark} ${r.name}${sym ? ` -> ${shortRef(sym)}` : ''}\n`); continue }
    if (sym) { x.out(`${r.mark} ${r.name.padEnd(width)} -> ${shortRef(sym)}\n`); continue }
    let track = ''
    const name = r.ref.startsWith('refs/heads/') ? shortRef(r.ref) : null, up = name === null ? null : upstreamOf(s, repo, name)
    if (up) {
      const uh = repo.ref(up.ref), parts: string[] = []
      if (uh) { const [a, b] = aheadBehind(s, r.h, uh); if (a) parts.push(`ahead ${a}`); if (b) parts.push(`behind ${b}`) } else parts.push('gone')
      track = verbose > 1 ? `[${up.short}${parts.length ? `: ${parts.join(', ')}` : ''}] ` : parts.length ? `[${parts.join(', ')}] ` : ''
    }
    const tree = verbose > 1 && name !== null ? usedBy(x, name, false) : undefined
    x.out(`${r.mark} ${r.name.padEnd(width)} ${s.short(r.h)} ${tree ? `(${tree.root}) ` : ''}${track}${s.subject(r.h)}\n`)
  }
  return 0
}

/** Новая ветка от origin/x сразу отслеживает её. */
function autoTrack(x: Ctx, name: string, start: string, force: boolean, never: boolean): void {
  if (never) return
  const ref = fullRef(x.repo, start)
  if (ref && (ref.startsWith('refs/remotes/') || (force && ref.startsWith('refs/heads/')))) setUpstream(x, name, start)
}

// --- switch и checkout ---

const DETACHED = (name: string) => `Note: switching to '${name}'.

You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by switching back to a branch.

If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -c with the switch command. Example:

  git switch -c <new-branch-name>

Or undo this operation with:

  git switch -

Turn off this advice by setting config variable advice.detachedHead to false

`

interface SwitchTo { create?: string; reset?: boolean; start: string; branch: string | null; force: boolean; track: boolean; noTrack: boolean; quiet: boolean; detach?: boolean }

function switchTo(x: Ctx, o: SwitchTo): number {
  const { s, repo, wt } = x
  const cur = headBranch(wt), old = headHash(repo, wt), from = cur ?? old!
  if (wt.mergeHeads.length && !o.force && o.create === undefined) throw fatal('cannot switch branch while merging\nConsider "git merge --quit" or "git worktree add".')
  if (wt.conflicts.size && !o.force && !wt.sequence) {
    for (const f of wt.conflicts.keys()) x.out(`${f}: needs merge\n`)
    throw new GitError('error: you need to resolve your current index first', 1)
  }
  if (wt.sequence && !o.force) {
    const k = wt.sequence.kind
    throw fatal(`cannot switch branch ${k === 'rebase' ? 'while rebasing' : k === 'revert' ? 'while reverting' : 'while cherry-picking'}\nConsider "git ${k} --quit" or "git worktree add".`)
  }
  if (o.create !== undefined) {
    checkRefName(o.create, 'branch')
    if (repo.refs.has(`refs/heads/${o.create}`) && !o.reset) throw fatal(`a branch named '${o.create}' already exists`)
    if (!old && o.start === 'HEAD') {
      wt.head = `ref: refs/heads/${o.create}`
      x.err(`Switched to a new branch '${o.create}'\n`)
      return 0
    }
  }
  if (o.branch !== null) {
    const t = usedBy(x, o.branch, false)
    if (t) throw fatal(`'${o.branch}' is already used by worktree at '${t.root}'`)
  }
  const hash = commitOf(x, o.start, () => fatal(`invalid reference: ${o.start}`))
  const branchName = o.create ?? o.branch
  s.switchTree(repo, wt, s.store.files(old), s.store.files(hash), 'checkout', o.force)
  if (o.force) { wt.mergeHeads = []; wt.mergeMsg = null }
  const was = wt.head
  wt.head = hash
  const st = s.status(repo, wt)
  wt.head = was
  const dirty = [...st.staged, ...st.unstaged].sort((a, b) => cmp(a.path, b.path))
  const shown = new Map(dirty.map(c => [c.path, c.status === 'R' ? 'A' : c.status]))
  if (!o.quiet) for (const [f, c] of shown) x.out(`${c}\t${s.quote(repo, f)}\n`)
  const existed = o.create !== undefined && repo.refs.has(`refs/heads/${o.create}`)
  if (o.create !== undefined) s.setRef(repo, `refs/heads/${o.create}`, hash, `branch: ${existed ? 'Reset to' : 'Created from'} ${o.start}`)
  const leaving = cur === null && old && old !== hash && branchName !== cur ? old : null
  if (leaving && !o.quiet && !wt.bisect) {
    const tips = [...repo.refs.values()].map(h => s.store.peel(h)).filter(h => s.store.map.get(h)?.type === 'commit')
    const reach = s.ancestors([...tips, hash]), lost = [...s.ancestors([leaving])].filter(h => !reach.has(h))
    if (lost.length) {
      const list = walk(x, { include: [leaving], exclude: [...tips, hash] })
      x.err(`Warning: you are leaving ${lost.length} commit${lost.length > 1 ? 's' : ''} behind, not connected to\nany of your branches:\n\n${list.slice(0, 4).map(h => `  ${s.short(h)} ${s.subject(h)}\n`).join('')}${list.length > 4 ? ` ... and ${list.length - 4} more.\n` : ''}\nIf you want to keep ${lost.length > 1 ? 'them' : 'it'} by creating a new branch, this may be a good time\nto do so with:\n\n git branch <new-branch-name> ${s.short(leaving)}\n\n`)
    } else x.err(`Previous HEAD position was ${s.short(leaving)} ${s.subject(leaving)}\n`)
  }
  if (branchName !== null) {
    s.attach(repo, wt, `ref: refs/heads/${branchName}`, `checkout: moving from ${from} to ${branchName}`)
    if (!o.quiet) x.err(o.create !== undefined ? existed ? `Switched to and reset branch '${branchName}'\n` : `Switched to a new branch '${branchName}'\n` : cur === branchName ? `Already on '${branchName}'\n` : `Switched to branch '${branchName}'\n`)
    if (o.create !== undefined) autoTrack(x, o.create, o.start, o.track, o.noTrack)
    else if (!o.quiet) x.out(trackingText(s, repo, branchName))
  } else {
    s.attach(repo, wt, hash, `checkout: moving from ${from} to ${o.start}`)
    if (!o.quiet) {
      if (cur !== null && !o.detach && s.configBool(repo, 'advice.detachedHead') !== false) x.err(DETACHED(o.start))
      x.err(`HEAD is now at ${s.short(hash)} ${s.subject(hash)}\n`)
    }
  }
  hook(x, 'post-checkout', [old ?? '0'.repeat(40), hash, '1'])
  return 0
}

/** Ветка origin/<имя>, если локальной нет и такая ровно одна. */
function guessRemote(x: Ctx, name: string): string | null {
  const hits = x.repo.remotes().filter(r => x.repo.refs.has(`refs/remotes/${r}/${name}`))
  return hits.length === 1 ? `${hits[0]}/${name}` : null
}

export function switchCommand(x: Ctx, argv: string[]): number {
  const p = parseArgs('switch', argv.map(a => a === '-' ? '@{-1}' : a), 'c|create= C|force-create= d|detach f|force|discard-changes orphan= t|track no-track guess no-guess q|quiet m|merge')
  const { repo, wt } = x
  if (p.has('merge')) throw unsupported('git switch --merge')
  if (p.has('orphan')) return orphan(x, p.val('orphan')!, true)
  let [target] = p.args
  const create = p.val('create') ?? p.val('force-create')
  const base = { force: p.has('discard-changes'), track: p.has('track'), noTrack: p.has('no-track'), quiet: p.has('quiet') }
  if (create !== undefined) return switchTo(x, { ...base, create, reset: p.has('force-create'), start: target ?? 'HEAD', branch: null })
  if (!target) throw fatal('missing branch or commit argument')
  if (target === '@{-1}') {
    const prev = previousBranch(wt, 1)
    if (!prev) throw fatal('invalid reference: @{-1}')
    target = prev
  }
  if (p.has('detach')) return switchTo(x, { ...base, start: target, branch: null, detach: true })
  if (repo.refs.has(`refs/heads/${target}`)) return switchTo(x, { ...base, start: target, branch: target })
  if (p.has('track')) return switchTo(x, { ...base, create: target.split('/').slice(1).join('/'), start: target, branch: null })
  const remote = p.has('no-guess') ? null : guessRemote(x, target)
  if (remote) return switchTo(x, { ...base, create: target, start: remote, branch: null })
  if (!resolve(x, target)) throw fatal(`invalid reference: ${target}`)
  const ref = fullRef(repo, target), kind = ref?.startsWith('refs/tags/') ? 'tag' : ref?.startsWith('refs/remotes/') ? 'remote branch' : 'commit'
  throw fatal(`a branch is expected, got ${kind} '${target}'\nhint: If you want to detach HEAD at the commit, try again with the --detach option.`)
}

function orphan(x: Ctx, name: string, clear: boolean): number {
  const { s, repo, wt } = x
  checkRefName(name, 'branch')
  if (repo.refs.has(`refs/heads/${name}`)) throw fatal(`a branch named '${name}' already exists`)
  if (clear) s.switchTree(repo, wt, s.store.files(headHash(repo, wt)), new Map(), 'checkout')
  wt.head = `ref: refs/heads/${name}`
  x.err(`Switched to a new branch '${name}'\n`)
  return 0
}

export function checkout(x: Ctx, argv: string[]): number {
  const p = parseArgs('checkout', argv.map(a => a === '-' ? '@{-1}' : a), 'b= B= d|detach f|force orphan= t|track no-track ours theirs p|patch q|quiet m|merge conflict= guess no-guess')
  const { s, repo, wt } = x
  if (p.has('patch')) throw unsupported('git checkout -p')
  if (p.has('merge') || p.has('conflict')) throw unsupported('git checkout --merge / --conflict')
  if (p.has('orphan')) return orphan(x, p.val('orphan')!, false)
  const base = { force: p.has('force'), track: p.has('track'), noTrack: p.has('no-track'), quiet: p.has('quiet') }
  const create = p.val('b') ?? p.val('B')
  if (create !== undefined) return switchTo(x, { ...base, create, reset: p.has('B'), start: p.args[0] ?? 'HEAD', branch: null })
  const args = [...p.args]
  const sides = p.has('ours') || p.has('theirs')
  let rev: string | null = null
  if (args.length && !sides && (p.paths || args[0] === '@{-1}' || resolve(x, args[0]!) || repo.refs.has(`refs/heads/${args[0]}`))) rev = args.shift()!
  const specs = [...args, ...(p.paths ?? [])]
  if (sides) {
    if (!specs.length) throw fatal("'--ours/--theirs' cannot be used with switching branches")
    checkoutStage(x, specs, p.has('ours') ? 2 : 3)
    x.err(`Updated ${specs.length} path${specs.length === 1 ? '' : 's'} from the index\n`)
    return 0
  }
  if (specs.length) {
    if (rev === null && specs.length === 1 && !p.paths && !s.fs.exists(s.fs.resolve(specs[0]!, x.cwd)) && !wt.index.has(s.fs.resolve(specs[0]!, x.cwd).slice(wt.root.length + 1))) {
      const remote = p.has('no-guess') ? null : guessRemote(x, specs[0]!)
      if (remote) return switchTo(x, { ...base, create: specs[0]!, start: remote, branch: null })
    }
    const h = rev === null ? null : commitOf(x, rev)
    const n = restorePaths(x, specs, h ? s.store.files(h) : null, h !== null, true, true)
    if (!p.has('quiet') && (!p.paths || rev !== null || n)) {
      const k = h ? [...s.store.files(h)].length && n : n
      if (!p.paths) x.err(`Updated ${k} path${k === 1 ? '' : 's'} from ${h ? s.short(s.store.commit(h).tree) : 'the index'}\n`)
    }
    return 0
  }
  if (rev === null) {
    if (p.has('force')) { s.switchTree(repo, wt, s.store.files(headHash(repo, wt)), s.store.files(headHash(repo, wt)), 'checkout', true); clearOperation(wt); return 0 }
    const b = headBranch(wt)
    const st = s.status(repo, wt)
    for (const c of [...st.staged, ...st.unstaged]) x.out(`${c.status}\t${c.path}\n`)
    if (b !== null) x.out(trackingText(s, repo, b))
    return 0
  }
  if (rev === '@{-1}') {
    const prev = previousBranch(wt, 1)
    if (!prev) throw new GitError("error: pathspec '-' did not match any file(s) known to git", 1)
    rev = prev
  }
  if (!p.has('detach') && repo.refs.has(`refs/heads/${rev}`)) return switchTo(x, { ...base, start: rev, branch: rev })
  if (p.has('track')) return switchTo(x, { ...base, create: rev.split('/').slice(1).join('/'), start: rev, branch: null })
  return switchTo(x, { ...base, start: rev, branch: null, detach: p.has('detach') })
}

// --- merge ---

/** Список конфликтных файлов, который git дописывает в сообщение комментарием. */
const conflictNote = (paths: Iterable<string>): string => {
  const l = [...paths].sort(cmp)
  return l.length ? `\n# Conflicts:\n${l.map(p => `#\t${p}\n`).join('')}` : ''
}

const requireCleanIndex = (x: Ctx, verb: string): void => {
  const { s, repo, wt } = x
  const st = s.status(repo, wt)
  if (st.staged.length) throw new GitError(`error: Your local changes to the following files would be overwritten by ${verb}:\n${st.staged.map(c => `  ${c.path}`).join('\n')}`, verb === 'merge' ? 2 : 1)
}

export function mergeMessage(x: Ctx, name: string, source?: string): string {
  const cur = headBranch(x.wt), ref = fullRef(x.repo, name)
  const kind = source !== undefined ? 'branch' : ref?.startsWith('refs/tags/') ? 'tag' : ref?.startsWith('refs/remotes/') ? 'remote-tracking branch' : ref?.startsWith('refs/heads/') ? 'branch' : 'commit'
  return `Merge ${kind} '${name}'${source === undefined ? '' : ` of ${source}`}${cur === 'master' || cur === (x.s.config(x.repo, 'init.defaultBranch') ?? 'master') ? '' : ` into ${cur ?? 'HEAD'}`}\n`
}

const MERGE_SPEC = 'ff no-ff ff-only squash no-squash commit no-commit m|message= F|file= e|edit no-edit X|strategy-option= s|strategy= allow-unrelated-histories abort continue quit q|quiet stat n|no-stat v|verbose log=? no-verify signoff S|gpg-sign=? autostash no-autostash'
export function merge(x: Ctx, argv: string[]): number {
  const p = parseArgs('merge', argv, MERGE_SPEC)
  const { s, repo, wt } = x
  if (p.has('abort')) {
    if (!wt.mergeHeads.length) throw fatal('There is no merge to abort (MERGE_HEAD missing).')
    abortTo(x, headHash(repo, wt)!)
    s.logHead(repo, wt, headHash(repo, wt), headHash(repo, wt)!, 'reset: moving to HEAD')
    clearOperation(wt)
    return 0
  }
  if (p.has('quit')) { clearOperation(wt); return 0 }
  if (p.has('continue')) {
    if (!wt.mergeHeads.length) throw fatal('There is no merge in progress (MERGE_HEAD missing).')
    if (wt.conflicts.size) throw unmergedError(x, 'Committing')
    return makeCommit(x, { message: wt.mergeMsg ?? 'Merge\n' })
  }
  if (wt.mergeHeads.length && !wt.conflicts.size) throw fatal('You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.')
  if (wt.conflicts.size) throw new GitError("error: Merging is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.")
  if (p.args.length > 1) throw unsupported('слияние трёх и более веток сразу (octopus)')
  let name = p.args[0]
  if (name === undefined) {
    const b = headBranch(wt), up = b === null ? null : upstreamOf(s, repo, b)
    if (!up) throw fatal(b === null ? 'No current branch.' : 'No remote for the current branch.')
    name = up.short
  }
  if (name === '-') name = previousBranch(wt, 1) ?? '-'
  const other = commitOf(x, name, () => new GitError(`merge: ${name} - not something we can merge`, 1))
  return mergeCommit(x, other, name, p, null)
}

/** Возвращает рабочую папку к коммиту, отменяя незавершённую операцию. */
function abortTo(x: Ctx, hash: string): void {
  const { s, repo, wt } = x
  s.switchTree(repo, wt, s.store.files(headHash(repo, wt)), s.store.files(hash), 'checkout', true)
}

export function mergeCommit(x: Ctx, other: string, name: string, p: Parsed, source: string | null): number {
  const { s, repo, wt } = x, head = headHash(repo, wt)
  const action = source === null ? `merge ${name}` : 'pull'
  const st = p.val('strategy')
  if (st && !['ort', 'recursive', 'ours'].includes(st)) throw unsupported(`стратегию слияния ${st}`)
  const X = p.val('strategy-option')
  if (X && X !== 'ours' && X !== 'theirs') throw unsupported(`-X ${X}`)
  const cfg = s.config(repo, 'merge.ff')
  const noFf = p.has('no-ff') || (cfg === 'false' && !p.has('ff') && !p.has('ff-only')), only = p.has('ff-only') || (cfg === 'only' && !p.has('ff') && !p.has('no-ff'))
  if (p.has('squash') && p.has('no-ff')) throw fatal("options '--squash' and '--no-ff.' cannot be used together")
  const quiet = p.has('quiet'), stat = (a: Flat, b: Flat) => { if (!quiet && !p.has('no-stat')) x.out(fastForwardStat(x, a, b)) }
  const say = (t: string) => { if (!quiet) x.out(t) }
  const custom = p.opts['message'] ? `${p.opts['message'].join('\n\n')}\n` : p.val('file') !== undefined ? messageFrom(x, p, null).text : x.stdin !== null && !p.has('no-edit') && source === null ? cleanMessage(x.stdin, true) : null
  if (!head) {
    s.switchTree(repo, wt, new Map(), s.store.files(other), 'merge')
    s.moveHead(repo, wt, other, 'initial pull')
    return 0
  }
  if (s.isAncestor(other, head)) { say('Already up to date.\n'); return 0 }
  const files = s.store.files(head), theirs = s.store.files(other)
  const linear = s.isAncestor(head, other)
  const squashMsg = () => `Squashed commit of the following:\n\n${walk(x, { include: [other], exclude: [head] }).map(h => {
    const c = s.store.commit(h)
    return `commit ${h}\nAuthor: ${c.author.name} <${c.author.email}>\nDate:   ${dateOf(x, h)}\n\n${c.message.trimEnd().split('\n').map(l => `    ${l}`.trimEnd()).join('\n')}\n`
  }).join('\n')}`
  if (linear && !noFf) {
    say(`Updating ${s.short(head)}..${s.short(other)}\n`)
    if (!p.has('squash')) s.switchTree(repo, wt, files, theirs, 'merge')
    else { s.switchTree(repo, wt, files, theirs, 'merge'); wt.mergeMsg = squashMsg(); say('Fast-forward\nSquash commit -- not updating HEAD\n'); stat(files, theirs); return 0 }
    say(`Fast-forward${custom ? ' (no commit created; -m option ignored)' : ''}\n`)
    stat(files, theirs)
    wt.origHead = head
    s.moveHead(repo, wt, other, `${action}: Fast-forward`)
    hook(x, 'post-merge', ['0'])
    return 0
  }
  if (only) throw new GitError(`hint: Diverging branches can't be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nhint: Disable this message with "git config set advice.diverging false"\nfatal: Not possible to fast-forward, aborting.`)
  const bases = s.mergeBases(head, other)
  if (!bases.length && !p.has('allow-unrelated-histories')) throw fatal('refusing to merge unrelated histories')
  requireCleanIndex(x, 'merge')
  s.person(repo)
  const m: MergeResult = st === 'ours' ? { files, conflicts: new Map(), messages: [] } : s.mergeTrees(s.baseFiles(head, other), files, theirs, { ours: 'HEAD', theirs: source === null ? name : other }, X as 'ours' | 'theirs' | undefined)
  try { s.applyMerge(repo, wt, files, m) } catch (e) {
    if (e instanceof GitError && e.code === 1) throw new GitError(`${e.message}\nMerge with strategy ort failed.`, 2)
    throw e
  }
  for (const t of m.messages) say(`${t}\n`)
  const message = custom ?? mergeMessage(x, name, source ?? undefined)
  wt.origHead = head
  if (p.has('squash')) {
    wt.mergeMsg = squashMsg()
    if (!m.conflicts.size) { x.out('Squash commit -- not updating HEAD\n'); x.err('Automatic merge went well; stopped before committing as requested\n'); return 0 }
    x.out('Squash commit -- not updating HEAD\nAutomatic merge failed; fix conflicts and then commit the result.\n')
    return 1
  }
  wt.mergeHeads = [other]
  wt.mergeMsg = message + conflictNote(m.conflicts.keys())
  if (m.conflicts.size) { x.out('Automatic merge failed; fix conflicts and then commit the result.\n'); return 1 }
  if (p.has('no-commit')) { x.err('Automatic merge went well; stopped before committing as requested\n'); return 0 }
  if (!p.has('no-verify') && hook(x, 'pre-merge-commit')) return 1
  const gitMsg = `${wt.gitDir}/MERGE_MSG`
  s.fs.write(gitMsg, message)
  const rel = gitMsg.startsWith(`${wt.root}/`) ? gitMsg.slice(wt.root.length + 1) : gitMsg
  if (hook(x, 'prepare-commit-msg', [rel, 'merge']) || (!p.has('no-verify') && hook(x, 'commit-msg', [rel]))) return 1
  const hash = s.createCommit(repo, s.store.tree(wt.index), [head, other], cleanMessage(s.fs.read(gitMsg) ?? message))
  wt.mergeHeads = []
  wt.mergeMsg = null
  const strategy = st === 'ours' ? 'ours' : 'ort'
  s.moveHead(repo, wt, hash, `${action}: Merge made by the '${strategy}' strategy.`)
  say(`Merge made by the '${strategy}' strategy.\n`)
  stat(files, s.store.files(hash))
  hook(x, 'post-merge', ['0'])
  return 0
}
import { formatDate } from './show.ts'
const dateOf = (x: Ctx, h: string) => formatDate(x.s.store.commit(h).author, 'default', x.s.clock)

// --- cherry-pick и revert ---

interface PickResult { conflict: boolean; empty: boolean }
/** Накладывает изменения коммита (или обратные им) на HEAD в индекс и рабочую папку. */
function applyCommit(x: Ctx, hash: string, reverse: boolean, mainline?: number, useIndex = false): PickResult {
  const { s, repo, wt } = x, c = s.store.commit(hash)
  if (c.parents.length > 1 && mainline === undefined) throw new GitError(`error: commit ${hash} is a merge but no -m option was given.\nfatal: ${reverse ? 'revert' : 'cherry-pick'} failed`)
  if (c.parents.length < 2 && mainline !== undefined) throw new GitError(`error: mainline was specified but commit ${hash} is not a merge.\nfatal: ${reverse ? 'revert' : 'cherry-pick'} failed`)
  const parent = s.store.files(c.parents[(mainline ?? 1) - 1] ?? null), own = s.store.files(hash)
  const ours = useIndex ? new Map(wt.index) : s.store.files(headHash(repo, wt))
  const name = `${s.short(hash)} (${s.subject(hash)})`
  const m = s.mergeTrees(reverse ? own : parent, ours, reverse ? parent : own, { ours: 'HEAD', theirs: reverse ? `parent of ${name}` : name })
  s.applyMerge(repo, wt, ours, m)
  for (const t of m.messages) x.out(`${t}\n`)
  return { conflict: m.conflicts.size > 0, empty: !m.conflicts.size && s.store.tree(m.files) === s.store.tree(ours) }
}

const revertMessage = (x: Ctx, hash: string, mainline?: number): string => {
  const c = x.s.store.commit(hash), subj = subjectOf(c.message), again = /^Revert "(.*)"$/.exec(subj)
  return `${again && !again[1]!.startsWith('Revert "') ? `Reapply "${again[1]}"` : `Revert "${subj}"`}\n\nThis reverts commit ${hash}${mainline === undefined ? '' : `, reversing\nchanges made to ${c.parents[mainline - 1]}`}.\n`
}

const pickHint = (cmd: string, abort: string) => `hint: After resolving the conflicts, mark them with\nhint: "git add/rm <pathspec>", then run\nhint: "git ${cmd} --continue".\nhint: You can instead skip this commit with "git ${cmd} --skip".\nhint: To abort and get back to the state before "git ${cmd}",\nhint: run "git ${cmd} ${abort}".\nhint: Disable this message with "git config set advice.mergeConflict false"\n`

function requireClean(x: Ctx, cmd: string): void {
  const st = x.s.status(x.repo, x.wt)
  if (st.staged.length || x.wt.conflicts.size) {
    if (x.wt.conflicts.size) throw new GitError(`error: ${cmd === 'revert' ? 'Reverting' : 'Cherry-picking'} is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: ${cmd} failed`)
    throw new GitError(`error: your local changes would be overwritten by ${cmd}.\nhint: commit your changes or stash them to proceed.\nfatal: ${cmd} failed`)
  }
}

export function pick(x: Ctx, kind: 'cherry-pick' | 'revert', argv: string[]): number {
  const p = parseArgs(kind, argv, 'n|no-commit x m|mainline= e|edit no-edit continue skip abort quit s|signoff S|gpg-sign=? allow-empty ff X|strategy-option= keep-redundant-commits')
  const { s, repo, wt } = x
  const seq = wt.sequence?.kind === kind ? wt.sequence : null
  const none = () => new GitError(`error: no cherry-pick or revert in progress\nfatal: ${kind} failed`)
  if (p.has('strategy-option') || p.has('signoff')) throw unsupported(`git ${kind} -X / -s`)
  if (p.has('abort')) {
    if (!seq) throw none()
    abortTo(x, seq.origHead)
    s.moveHead(repo, wt, seq.origHead, `reset: moving to ${seq.origHead}`)
    wt.sequence = null
    wt.mergeMsg = null
    return 0
  }
  if (p.has('quit')) { wt.sequence = null; return 0 }
  if (p.has('skip')) {
    if (!seq) throw none()
    abortTo(x, headHash(repo, wt)!)
    s.logHead(repo, wt, headHash(repo, wt), headHash(repo, wt)!, `reset: moving to ${headHash(repo, wt)}`)
    seq.current = null
    wt.mergeMsg = null
    return runPicks(x, seq)
  }
  if (p.has('continue')) {
    if (!seq) throw none()
    if (wt.conflicts.size) throw unmergedError(x, 'Committing')
    if (seq.current) {
      const cur = seq.current
      const st = s.status(repo, wt)
      if (!st.staged.length) return emptyPick(x, kind)
      const code = makeCommit(x, { message: wt.mergeMsg ?? s.store.commit(cur).message, verb: kind === 'cherry-pick' ? 'commit (cherry-pick)' : 'commit', showDate: kind === 'cherry-pick', ...(kind === 'cherry-pick' && { author: s.store.commit(cur).author }) })
      if (code) return code
    }
    wt.sequence = null
    return seq.todo.length ? runPicks(x, seq) : 0
  }
  if (wt.sequence) throw new GitError(`error: ${wt.sequence.kind} is already in progress\nhint: try "git ${wt.sequence.kind} (--continue | --skip | --abort | --quit)"\nfatal: ${kind} failed`)
  if (!p.args.length) throw new GitError(`usage: git ${kind} [--edit] [-n] [-m <parent-number>] [-s] [-x] <commit>...`, 129)
  const head = headHash(repo, wt)
  if (!head) throw fatal('your current branch does not have any commits yet')
  const todo: string[] = []
  for (const a of p.args) {
    const r = /^(.*?)\.\.(?!\.)(.*)$/.exec(a)
    if (r) {
      const list = walk(x, { include: [commitOf(x, r[2] || 'HEAD')], exclude: [commitOf(x, r[1] || 'HEAD')], topo: true })
      todo.push(...(kind === 'revert' ? list : list.reverse()))
    } else todo.push(commitOf(x, a, () => fatal(`bad revision '${a}'`)))
  }
  if (!todo.length) throw new GitError(`error: empty commit set passed\nfatal: ${kind} failed`)
  if (!p.has('no-commit')) requireClean(x, kind)
  const m = p.val('mainline')
  return runPicks(x, { kind, origHead: head, todo, current: null, opts: { x: p.has('x'), noCommit: p.has('no-commit'), ...(m !== undefined && { mainline: Number(m) }) } }, p.has('allow-empty'))
}

function emptyPick(x: Ctx, kind: string): number {
  x.out(longStatus(x))
  x.err(`The previous cherry-pick is now empty, possibly due to conflict resolution.\nIf you wish to commit it anyway, use:\n\n    git commit --allow-empty\n\nOtherwise, please use 'git ${kind} --skip'\n`)
  return 1
}

function runPicks(x: Ctx, seq: PickState, allowEmpty = false): number {
  const { s, repo, wt } = x
  while (seq.todo.length) {
    const h = seq.todo.shift()!, c = s.store.commit(h), reverse = seq.kind === 'revert'
    wt.sequence = null
    const r = applyCommit(x, h, reverse, seq.opts.mainline, seq.opts.noCommit)
    let message = reverse ? revertMessage(x, h, seq.opts.mainline) : c.message
    if (!reverse && seq.opts.x) message = `${message.trimEnd()}\n${/\n\n.*\(cherry picked from[^\n]*\)$|\n\n(?:[\w-]+: [^\n]*\n?)+$/.test(message.trimEnd()) ? '' : '\n'}(cherry picked from commit ${h})\n`
    seq.current = h
    if (r.conflict) {
      if (!seq.opts.noCommit || seq.todo.length) wt.sequence = seq
      wt.mergeMsg = message + conflictNote(wt.conflicts.keys())
      x.err(`error: could not ${reverse ? 'revert' : 'apply'} ${s.short(h)}... ${s.subject(h)}\n${seq.opts.noCommit ? "hint: after resolving the conflicts, mark the corrected paths\nhint: with 'git add <paths>' or 'git rm <paths>'\nhint: Disable this message with \"git config set advice.mergeConflict false\"\n" : pickHint(seq.kind, '--abort')}`)
      return 1
    }
    if (seq.opts.noCommit) { if (reverse || seq.todo.length) wt.mergeMsg = message; continue }
    const ownEmpty = !reverse && c.parents.length === 1 && s.store.commit(c.parents[0]!).tree === c.tree
    if (r.empty && !(allowEmpty && ownEmpty)) { wt.sequence = seq; wt.mergeMsg = message; return emptyPick(x, seq.kind) }
    wt.mergeMsg = null
    const head = headHash(repo, wt)!
    const hash = s.createCommit(repo, s.store.tree(wt.index), [head], cleanMessage(message), reverse ? undefined : c.author)
    s.moveHead(repo, wt, hash, `${seq.kind}: ${subjectOf(message)}`)
    x.out(commitSummary(x, hash, { root: false, date: true }))
    hook(x, 'post-commit')
    seq.current = null
  }
  wt.sequence = null
  return 0
}

// --- rebase ---

const ACTIONS: Record<string, string> = { p: 'pick', r: 'reword', e: 'edit', s: 'squash', f: 'fixup', d: 'drop', x: 'exec', b: 'break' }

function parsePlan(x: Ctx, text: string, commits: string[]): TodoItem[] {
  const out: TodoItem[] = []
  text.split('\n').forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#') || line === 'noop') return
    const [, word, rest] = /^(\S+)\s*(.*)$/.exec(line)!
    const action = ACTIONS[word!] ?? word!
    const bad = (why: string) => new GitError(`error: строка ${i + 1} плана «${line}»: ${why}\nYou can fix this with 'git rebase --edit-todo' and then run 'git rebase --continue'.\nOr you can abort the rebase with 'git rebase --abort'.`, 1)
    if (action === 'break') { out.push({ action }); return }
    if (action === 'exec') { if (!rest) throw bad('после exec нужна команда'); out.push({ action, arg: rest }); return }
    if (!Object.values(ACTIONS).includes(action)) throw bad(`неизвестное действие «${word}». Есть: pick, reword, edit, squash, fixup, drop, exec, break`)
    const m = /^(?:-[cC]\s+)?(\S+)\s*(.*)$/.exec(rest ?? '')
    if (!m) throw bad('не указан коммит')
    const id = m[1]!
    const hash = /^\d{1,3}$/.test(id) ? commits[Number(id) - 1] : resolve(x, id)
    if (!hash) throw bad(`нет коммита «${id}» (в плане ${commits.length})`)
    if (!out.some(t => t.hash) && (action === 'squash' || action === 'fixup')) throw new GitError(`error: cannot '${action}' without a previous commit\nYou can fix this with 'git rebase --edit-todo' and then run 'git rebase --continue'.\nOr you can abort the rebase with 'git rebase --abort'.`, 1)
    out.push({ action, hash: x.s.store.peel(hash), ...(action === 'reword' && m[2] && { arg: m[2].replace(/^#\s*/, '') }) })
  })
  return out
}

export function rebase(x: Ctx, argv: string[]): number {
  const p = parseArgs('rebase', argv, 'i|interactive onto= root continue skip abort quit edit-todo autosquash no-autosquash autostash no-autostash x|exec= q|quiet f|force-rebase|no-ff keep-empty empty= r|rebase-merges=? X|strategy-option= update-refs ff stat n|no-stat committer-date-is-author-date show-current-patch no-verify v|verbose')
  const { s, repo, wt } = x
  for (const k of ['rebase-merges', 'update-refs', 'strategy-option', 'empty', 'committer-date-is-author-date', 'quit']) if (p.has(k)) throw unsupported(`git rebase --${k}`)
  const seq = wt.sequence?.kind === 'rebase' ? wt.sequence : null
  if (p.has('continue') || p.has('skip') || p.has('abort') || p.has('edit-todo') || p.has('show-current-patch')) {
    if (!seq) throw fatal('no rebase in progress')
    if (p.has('show-current-patch')) throw unsupported('git rebase --show-current-patch: используйте git show REBASE_HEAD')
    if (p.has('abort')) {
      abortTo(x, seq.origHead)
      wt.sequence = null
      wt.mergeMsg = null
      if (seq.headName) s.attach(repo, wt, `ref: ${seq.headName}`, `rebase (abort): returning to ${seq.headName}`)
      else s.moveHead(repo, wt, seq.origHead, `rebase (abort): returning to ${seq.origHead}`)
      popAutostash(x, seq)
      return 0
    }
    if (p.has('edit-todo')) {
      if (x.stdin === null) throw new EditorNeeded('rebase', planText(x, seq.todo), REBASE_HINT)
      seq.todo = parsePlan(x, x.stdin, seq.todo.flatMap(t => t.hash ? [t.hash] : []))
      return 0
    }
    if (p.has('skip')) {
      abortTo(x, headHash(repo, wt)!)
      wt.mergeMsg = null
      delete seq.stopped
      return runRebase(x, seq)
    }
    if (wt.conflicts.size) {
      for (const f of [...wt.conflicts.keys()].sort(cmp)) x.out(`${f}: needs merge\n`)
      x.out('You must edit all merge conflicts and then\nmark them as resolved using git add\n')
      return 1
    }
    const st = s.status(repo, wt)
    if (st.unstaged.length) {
      throw new GitError('error: cannot rebase: You have unstaged changes.\nerror: Please commit or stash them.'.replace('error: cannot rebase: ', 'error: '), 1)
    }
    const stop = seq.stopped
    if (stop && st.staged.length) {
      delete seq.stopped
      const message = wt.mergeMsg ?? s.store.commit(stop.hash).message
      wt.mergeMsg = null
      const head = headHash(repo, wt)!, hc = s.store.commit(head)
      const amend = stop.amend || stop.item.action === 'squash' || stop.item.action === 'fixup'
      const hash = s.createCommit(repo, s.store.tree(wt.index), amend ? hc.parents : [head], stop.amend ? hc.message : message, amend ? hc.author : s.store.commit(stop.hash).author)
      s.moveHead(repo, wt, hash, `rebase (continue): ${subjectOf(message)}`)
      x.out(commitSummary(x, hash, { root: false, date: amend }))
    } else delete seq.stopped
    wt.mergeMsg = null
    return runRebase(x, seq)
  }
  if (seq) throw fatal(`It seems that there is already a rebase-merge directory, and\nI wonder if you are in the middle of another rebase.  If that is the\ncase, please try\n\tgit rebase (--continue | --abort | --skip)\nIf that is not the case, please\n\trm -fr ".git/rebase-merge"\nand run me again.  I am stopping in case you still have something\nvaluable there.\n`)
  const args = [...p.args]
  let upstream: string
  if (p.has('root')) upstream = ''
  else if (args.length) upstream = args.shift()!
  else {
    const b = headBranch(wt), up = b === null ? null : upstreamOf(s, repo, b)
    if (!up) throw new GitError(b === null ? 'You are not currently on a branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase \'<branch>\'\n' : `There is no tracking information for the current branch.\nPlease specify which branch you want to rebase against.\nSee git-rebase(1) for details.\n\n    git rebase '<branch>'\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=<remote>/<branch> ${b}\n`, 1)
    upstream = up.short
  }
  if (upstream === '-') upstream = previousBranch(wt, 1) ?? '-'
  const upHash = p.has('root') ? null : commitOf(x, upstream, () => fatal(`invalid upstream '${upstream}'`))
  const ontoName = p.val('onto') ?? upstream
  const onto = p.val('onto') === undefined ? upHash : commitOf(x, ontoName, () => fatal(`Does not point to a valid commit '${ontoName}'`))
  if (hook(x, 'pre-rebase', [upstream, ...args])) throw fatal('The pre-rebase hook refused to rebase.')
  const plan = p.has('interactive')
  const st = s.status(repo, wt)
  const dirty = st.unstaged.length || st.staged.length || wt.conflicts.size
  const auto = p.has('autostash') || (s.configBool(repo, 'rebase.autostash') && !p.has('no-autostash'))
  if (dirty && !auto) {
    const un = st.unstaged.length > 0 || wt.conflicts.size > 0
    throw new GitError(`error: cannot rebase: ${un ? 'You have unstaged changes' : 'Your index contains uncommitted changes'}.\n${un && st.staged.length ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.`, 1)
  }
  const branchArg = args[0]
  const headNow = headHash(repo, wt)
  if (!headNow) throw fatal('You do not have any commits yet')
  const tip = branchArg ? commitOf(x, branchArg, () => fatal(`no such branch/commit '${branchArg}'`)) : headNow
  const all = walk(x, { include: [tip], exclude: upHash ? [upHash] : [], topo: true }).reverse().filter(h => s.store.commit(h).parents.length < 2)
  // Коммиты, которые уже есть в upstream под другим хешем, пропускаются.
  const patch = (h: string) => compareFiles(s.store, s.store.files(s.store.commit(h).parents[0] ?? null), s.store.files(h), false).map(c => `${c.path}\0${patchId(x, c.a?.hash, c.b?.hash)}`).join('\n')
  const theirs = new Set(upHash ? walk(x, { include: [upHash], exclude: [tip] }).filter(h => s.store.commit(h).parents.length < 2).map(patch) : [])
  const dup = all.filter(h => patch(h) !== '' && theirs.has(patch(h)))
  const commits = all.filter(h => !dup.includes(h))
  let todo: TodoItem[] = commits.map(hash => ({ action: 'pick', hash }))
  if (p.has('autosquash') || (plan && s.configBool(repo, 'rebase.autosquash') && !p.has('no-autosquash'))) todo = autosquash(x, todo)
  const exec = p.opts['exec']
  if (exec) todo = todo.flatMap((t, i) => todo[i + 1] && ['squash', 'fixup'].includes(todo[i + 1]!.action) ? [t] : [t, ...exec.map(arg => ({ action: 'exec', arg }))])
  if (plan) {
    // Пустой план и heredoc: `:` вместо редактора означает «оставить как есть».
    if (x.stdin === null && !(p.has('autosquash') && x.env['GIT_SEQUENCE_EDITOR'])) throw new EditorNeeded('rebase', planText(x, todo), REBASE_HINT)
    if (x.stdin !== null) todo = parsePlan(x, x.stdin, todo.flatMap(t => t.hash ? [t.hash] : []))
    if (!todo.length) { x.err('error: nothing to do\n'); return 1 }
  }
  if (!onto && !plan && !exec) {
    if (todo.every((t, i) => s.store.commit(t.hash!).parents[0] === (i ? todo[i - 1]!.hash : undefined)) && !p.has('no-ff')) { x.out(`Current branch ${headBranch(wt) ?? 'HEAD'} is up to date.\n`); return 0 }
  }
  if (dup.length) x.err(`${dup.map(h => `warning: skipped previously applied commit ${s.short(h)}\n`).join('')}hint: use --reapply-cherry-picks to include skipped commits\nhint: Disable this message with "git config set advice.skippedCherryPicks false"\n`)
  const state: RebaseState = { kind: 'rebase', interactive: plan || !!exec, headName: headRef(wt), origHead: tip, onto: onto ?? '', ontoName, todo, done: [], total: todo.length, squash: null }
  if (dirty) {
    const h = createStash(x, 'autostash', 'no', null)
    if (h) { state.autostash = h; x.out(`Created autostash: ${s.short(h)}\n`); s.switchTree(repo, wt, s.store.files(headNow), s.store.files(headNow), 'checkout', true) }
  }
  if (branchArg) {
    const ref = repo.refs.has(`refs/heads/${branchArg}`) ? `refs/heads/${branchArg}` : null
    const other = ref && usedBy(x, branchArg, false)
    if (other) throw fatal(`'${branchArg}' is already used by worktree at '${other.root}'`)
    state.headName = ref
  }
  const base = onto ? s.mergeBases(onto, tip)[0] : null
  const straight = onto && base === onto && all.length === commits.length && upHash && (p.val('onto') === undefined || onto === s.mergeBases(upHash, tip)[0]) && commits.every((h, i) => s.store.commit(h).parents[0] === (i ? commits[i - 1] : onto)) && walk(x, { include: [tip], exclude: [onto] }).length === commits.length
  if (straight && !plan && !exec && !p.has('no-ff') && !p.has('autosquash')) {
    if (branchArg && headRef(wt) !== state.headName) {
      s.switchTree(repo, wt, s.store.files(headNow), s.store.files(tip), 'checkout')
      s.attach(repo, wt, state.headName ? `ref: ${state.headName}` : tip, `rebase (start): checkout ${branchArg}`)
    }
    if (!p.has('quiet')) x.out(`Current branch ${headBranch(wt) ?? 'HEAD'} is up to date.\n`)
    popAutostash(x, state)
    return 0
  }
  wt.origHead = tip
  if (onto) {
    // Первые pick, у которых родитель уже на месте, git не переигрывает.
    let start = onto
    while (!p.has('no-ff') && todo[0]?.action === 'pick' && s.store.commit(todo[0].hash!).parents[0] === start) { start = todo[0].hash!; state.done.push(todo.shift()!) }
    s.switchTree(repo, wt, s.store.files(headNow), s.store.files(start), 'checkout')
    s.attach(repo, wt, start, `rebase (start): checkout ${ontoName}`)
  } else {
    // --root: история строится заново от пустого дерева.
    const first = todo[0]!
    if (first.action === 'drop' || !first.hash) throw unsupported('план --root, который начинается не с коммита')
    const c = s.store.commit(first.hash)
    const keep = !c.parents.length
    const start = keep ? first.hash : s.createCommit(repo, rootPick(x, first.hash), [], c.message, c.author)
    s.switchTree(repo, wt, s.store.files(headNow), s.store.files(start), 'checkout')
    s.attach(repo, wt, start, `rebase (start): checkout ${start}`)
    state.onto = start
    todo.shift()
    state.done.push(first)
    if (first.action === 'reword') reword(x, first)
    if (first.action === 'edit') return stopForEdit(x, state, first)
  }
  wt.sequence = state
  return runRebase(x, state)
}

/** Дерево первого коммита при rebase --root: только его собственные изменения. */
function rootPick(x: Ctx, hash: string): string {
  const { s } = x, parent = s.store.commit(hash).parents[0] ?? null
  const m = s.mergeTrees(s.store.files(parent), new Map(), s.store.files(hash), { ours: 'HEAD', theirs: s.short(hash) })
  if (m.conflicts.size) throw unsupported('конфликт в первом коммите при --root')
  return s.store.tree(m.files)
}
import { formatHunks, hunks, splitLines } from './diff.ts'
const patchId = (x: Ctx, a: string | undefined, b: string | undefined) => formatHunks(hunks(splitLines(x.s.store.text(a)), splitLines(x.s.store.text(b)))).replace(/^@@.*$/gm, '').replace(/[ \t]+/g, '')

const REBASE_HINT = 'План читается сверху вниз. Действия: pick, reword (новое сообщение пишите в той же строке), edit, squash, fixup, drop. Удалённая строка — удалённый коммит.'
const planText = (x: Ctx, todo: TodoItem[]) => todo.map(t => `${t.action}${t.hash ? ` ${x.s.short(t.hash)} ${x.s.subject(t.hash)}` : t.arg ? ` ${t.arg}` : ''}\n`).join('')

function autosquash(x: Ctx, todo: TodoItem[]): TodoItem[] {
  const out: TodoItem[] = []
  for (const t of todo) {
    const m = /^(fixup|squash)! (.*)$/.exec(x.s.subject(t.hash!))
    const key = m?.[2]?.replace(/^(?:(?:fixup|squash)! )+/, '')
    let at = key === undefined ? -1 : out.findIndex(o => o.action === 'pick' && (x.s.subject(o.hash!) === key || o.hash!.startsWith(key)))
    if (at < 0 && key !== undefined) at = out.findIndex(o => o.action === 'pick' && x.s.subject(o.hash!).startsWith(key))
    if (at < 0) { out.push(t); continue }
    at++
    while (out[at] && out[at]!.action !== 'pick') at++
    out.splice(at, 0, { ...t, action: m![1]! })
  }
  return out
}

function popAutostash(x: Ctx, seq: RebaseState): void {
  if (!seq.autostash) return
  let ok = false
  const quiet: Ctx = { ...x, out: () => undefined, err: () => undefined }
  try { ok = applyStash(quiet, seq.autostash, false, true) } catch { /* ниже */ }
  if (ok) x.err('Applied autostash.\n')
  else {
    abortTo(x, headHash(x.repo, x.wt)!)
    x.s.setRef(x.repo, 'refs/stash', seq.autostash, 'autostash')
    x.err('Applying autostash resulted in conflicts.\nYour changes are safe in the stash.\nYou can run "git stash pop" or "git stash drop" at any time.\n')
  }
}

function reword(x: Ctx, item: TodoItem): void {
  const { s, repo, wt } = x
  if (!item.arg) return
  const head = headHash(repo, wt)!, c = s.store.commit(head), message = cleanMessage(item.arg)
  if (message === c.message) return
  const hash = s.createCommit(repo, c.tree, c.parents, message, c.author)
  s.moveHead(repo, wt, hash, `rebase (reword): ${subjectOf(message)}`)
  x.out(commitSummary(x, hash, { root: !c.parents.length, date: true }))
}
function stopForEdit(x: Ctx, seq: RebaseState, item: TodoItem): number {
  seq.stopped = { hash: item.hash!, item, amend: true }
  x.wt.sequence = seq
  x.err(`Stopped at ${x.s.short(item.hash!)}...  # ${x.s.subject(item.hash!)}\nYou can amend the commit now, with\n\n  git commit --amend \n\nOnce you are satisfied with your changes, run\n\n  git rebase --continue\n`)
  return 0
}

function runRebase(x: Ctx, seq: RebaseState): number {
  const { s, repo, wt } = x
  while (seq.todo.length) {
    const item = seq.todo.shift()!
    seq.done.push(item)
    if (item.action === 'break') { x.err(`Stopped at ${s.short(headHash(repo, wt)!)}... ${s.subject(headHash(repo, wt)!)}\n`); return 0 }
    if (item.action === 'exec') {
      x.err(`Executing: ${item.arg}\n`)
      const code = x.shell(item.arg!, [], wt.root)
      if (code) { x.err(`warning: execution failed: ${item.arg}\nYou can fix the problem, and then run\n\n  git rebase --continue\n\n\n`); return 1 }
      continue
    }
    if (item.action === 'drop') continue
    const h = item.hash!, c = s.store.commit(h), head = headHash(repo, wt)!
    const meld = item.action === 'squash' || item.action === 'fixup'
    if (!meld) seq.squash = null
    if (!meld && c.parents[0] === head) {
      // Родитель тот же — коммит переносить не нужно.
      s.switchTree(repo, wt, s.store.files(head), s.store.files(h), 'checkout')
      s.moveHead(repo, wt, h, 'rebase: fast-forward')
    } else {
      const was = s.store.commit(head)
      const r = applyCommit(x, h, false)
      let message = c.message
      if (meld) {
        seq.squash ??= [was.message]
        if (item.action === 'squash') seq.squash.push(/^(fixup|squash)! /.test(c.message) ? c.message.split('\n').slice(1).join('\n') : c.message)
        message = cleanMessage(seq.squash.map(m => m.trimEnd()).join('\n\n'))
      }
      if (r.conflict) {
        seq.stopped = { hash: h, item, amend: false }
        wt.mergeMsg = item.action === 'reword' && item.arg ? cleanMessage(item.arg) : message
        x.err(`error: could not apply ${s.short(h)}... ${s.subject(h)}\nhint: Resolve all conflicts manually, mark them as resolved with\nhint: "git add/rm <conflicted_files>", then run "git rebase --continue".\nhint: You can instead skip this commit: run "git rebase --skip".\nhint: To abort and get back to the state before "git rebase", run "git rebase --abort".\nhint: Disable this message with "git config set advice.mergeConflict false"\nCould not apply ${s.short(h)}... # ${s.subject(h)}\n`)
        return 1
      }
      const wasEmpty = s.store.commit(c.parents[0] ?? h).tree === c.tree && c.parents.length > 0
      if (!meld && r.empty && !wasEmpty) { x.err(`dropping ${h} ${s.subject(h)} -- patch contents already upstream\n`); continue }
      const hash = s.createCommit(repo, s.store.tree(wt.index), meld ? was.parents : [head], message, meld ? was.author : c.author)
      s.moveHead(repo, wt, hash, `rebase (${item.action === 'reword' ? 'reword' : item.action}): ${subjectOf(message)}`)
      if (meld && !['squash', 'fixup'].includes(seq.todo[0]?.action ?? '')) { if (seq.squash!.length > 1) x.out(commitSummary(x, hash, { root: !was.parents.length, date: true })); seq.squash = null }
    }
    if (item.action === 'reword') reword(x, item)
    if (item.action === 'edit') return stopForEdit(x, seq, item)
  }
  wt.sequence = null
  const hash = headHash(repo, wt)!
  if (seq.headName) {
    s.setRef(repo, seq.headName, hash, `rebase (finish): ${seq.headName} onto ${seq.onto}`)
    s.attach(repo, wt, `ref: ${seq.headName}`, `rebase (finish): returning to ${seq.headName}`)
  }
  popAutostash(x, seq)
  x.err(`Successfully rebased and updated ${seq.headName ?? 'detached HEAD'}.\n`)
  return 0
}

// --- bisect ---

export function bisect(x: Ctx, argv: string[]): number {
  const { s, repo, wt } = x
  const sub = argv[0], rest = argv.slice(1).filter(a => a !== '--')
  const b = wt.bisect
  const need = () => { if (!b) throw new GitError('You need to start by "git bisect start"\n', 1); return b }
  if (sub === undefined || sub === 'help') throw new GitError("usage: git bisect [start|bad|good|new|old|terms|skip|next|reset|visualize|view|replay|log|run]", 1)
  if (sub === 'start') {
    if (rest.some(r => r.startsWith('-'))) throw unsupported('параметры git bisect start')
    const revs = rest.map(r => commitOf(x, r, () => fatal(`'${r}' does not appear to be a valid revision`)))
    const head = headHash(repo, wt)
    if (!head) throw fatal('bad HEAD - I need a HEAD')
    wt.bisect = { start: b?.start ?? headBranch(wt) ?? head, bad: revs[0] ?? null, good: revs.slice(1), skip: [], log: [], terms: ['bad', 'good'], done: false }
    const note = (h: string, t: string) => `# ${t}: [${h}] ${s.subject(h)}\n`
    wt.bisect.log.push(...revs.map((h, i) => note(h, i ? 'good' : 'bad')), `git bisect start${rest.map(r => ` '${r}'`).join('')}\n`)
    if (!revs.length) wt.bisect.log.unshift('')
    return next(x)
  }
  if (sub === 'reset') {
    if (!b) return 0
    wt.bisect = null
    for (const r of repo.list('refs/bisect/')) repo.refs.delete(r)
    const target = rest[0] ?? b.start
    return checkout(x, [target])
  }
  if (sub === 'log') { x.out(need().log.join('')); return 0 }
  if (['bad', 'good', 'new', 'old', 'skip'].includes(sub)) {
    const state = need(), kind = sub === 'new' ? 'bad' : sub === 'old' ? 'good' : sub
    if (sub === 'new' || sub === 'old') state.terms = ['new', 'old']
    const hashes = (rest.length ? rest : ['HEAD']).map(r => commitOf(x, r, () => new GitError(`error: Bad rev input: ${r}`, 1)))
    if (kind === 'bad' && hashes.length > 1) throw new GitError("error: 'git bisect bad' can take only one argument.", 1)
    for (const h of hashes) {
      if (kind === 'bad') state.bad = h
      else state[kind as 'good' | 'skip'].push(h)
      state.log.push(`# ${sub}: [${h}] ${s.subject(h)}\n`)
      state.log.push(`git bisect ${sub} ${h}\n`)
    }
    return next(x)
  }
  if (sub === 'run') {
    const state = need()
    if (!rest.length) throw new GitError("error: 'git bisect run' failed: no command provided.", 1)
    if (!state.bad || !state.good.length) throw new GitError(`error: bisect run failed: нужны и плохой, и хороший коммит`, 1)
    const cmd = argv.slice(1).map(a => /^[\w./=:@%+-]+$/.test(a) ? a : `'${a.replace(/'/g, `'\\''`)}'`).join(' ')
    for (let i = 0; i < 1000; i++) {
      x.out(`running ${cmd.startsWith("'") ? cmd : argv.slice(1).map(a => `'${a}'`).join(' ')}\n`)
      const code = x.shell(cmd, [], wt.root)
      if (code >= 128) { x.err(`error: bisect run failed: exit code ${code} from ${cmd} is < 0 or >= 128\n`); return 1 }
      const r = bisect(x, [code === 125 ? 'skip' : code ? state.terms[0] : state.terms[1]])
      if (r) return r
      if (state.done) { x.out('bisect found first bad commit\n'); return 0 }
    }
    return 1
  }
  throw unsupported(`git bisect ${sub}`)
}

function next(x: Ctx): number {
  const { s, wt, repo } = x, b = wt.bisect!
  const [bad, good] = b.terms
  for (const r of repo.list('refs/bisect/')) repo.refs.delete(r)
  if (b.bad) repo.refs.set(`refs/bisect/${bad}`, b.bad)
  for (const g of b.good) repo.refs.set(`refs/bisect/${good}-${g}`, g)
  if (!b.bad || !b.good.length) {
    const text = `status: waiting for ${!b.bad && !b.good.length ? `both ${good} and ${bad} commits` : b.bad ? `${good} commit(s), ${bad} commit known` : `${bad} commit, ${b.good.length} ${good} commit${b.good.length > 1 ? 's' : ''} known`}\n`
    x.out(text)
    b.log.push(`# ${text}`)
    return 0
  }
  for (const g of b.good) {
    if (!s.isAncestor(g, b.bad)) {
      if (s.isAncestor(b.bad, g)) { x.err(`Some ${good} revs are not ancestors of the ${bad} rev.\ngit bisect cannot work properly in this case.\nMaybe you mistook ${good} and ${bad} revs?\n`); return 1 }
      throw unsupported('bisect, где хороший коммит не предок плохого')
    }
  }
  const set = walk(x, { include: [b.bad], exclude: b.good })
  const weight = new Map(set.map(h => [h, [...s.ancestors([h])].filter(a => set.includes(a)).length]))
  const n = set.length
  const found = () => {
    b.done = true
    const h = b.bad!, c = s.store.commit(h)
    b.log.push(`# first ${bad} commit: [${h}] ${s.subject(h)}\n`)
    x.out(`${h} is the first ${bad} commit\ncommit ${h}\nAuthor: ${c.author.name} <${c.author.email}>\nDate:   ${dateOf(x, h)}\n\n${c.message.trimEnd().split('\n').map(l => `    ${l}`).join('\n')}\n\n${fastForwardStat(x, s.store.files(c.parents[0] ?? null), s.store.files(h))}`)
    return 0
  }
  if (n === 1) return found()
  const score = (h: string) => Math.min(weight.get(h)!, n - weight.get(h)!)
  const order = [...set].reverse().filter(h => !b.skip.includes(h) && h !== b.bad)
  if (!order.length) {
    x.out(`There are only 'skip'ped commits left to test.\nThe first ${bad} commit could be any of:\n${set.map(h => `${h}\n`).join('')}We cannot bisect more!\n`)
    return 2
  }
  // git выбирает первый коммит, делящий список пополам, считая от старых.
  const best = order.reduce((a, h) => score(h) > score(a) ? h : a)
  const reaches = weight.get(best)!, left = n - reaches - 1
  const log2 = Math.floor(Math.log2(n)), e = 2 ** log2, steps = n < 3 ? 0 : e < 3 * (n - e) ? log2 : log2 - 1
  x.out(`Bisecting: ${left} revision${left === 1 ? '' : 's'} left to test after this (roughly ${steps} step${steps === 1 ? '' : 's'})\n`)
  const head = headHash(repo, wt)
  s.switchTree(repo, wt, s.store.files(head), s.store.files(best), 'checkout')
  s.attach(repo, wt, best, `checkout: moving from ${headBranch(wt) ?? head!} to ${best}`)
  x.out(`[${best}] ${s.subject(best)}\n`)
  return 0
}
export { badRev }
