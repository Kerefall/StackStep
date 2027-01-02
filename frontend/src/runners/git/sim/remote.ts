// Удалённые репозитории, рабочие деревья, подмодули и служебные команды.
import { checkRefName, longStatus, hook } from './basic.ts'
import { checkout, mergeCommit, rebase, setUpstream } from './history.ts'
import { parseArgs, type Ctx, type Io, type Parsed } from './context.ts'
import { Config, GitError, ObjectStore, ZERO, fatal, headBranch, headHash, headRef, shortRef, unsupported, type Repo } from './repo.ts'
import { commitOf, fullRef, parseRange, pathMatcher, resolve, upstreamOf, walk } from './revs.ts'
import { formatDate } from './show.ts'
import { HOME, type State } from './state.ts'
import { basename, byteLength, cmp, globToRegExp, normalizePath, posixRegExp } from './util.ts'

type Update = { flag: string; summary: string; from: string; to: string; note?: string }
const table = (rows: Update[], min = 10): string => {
  const w = Math.max(min, ...rows.map(r => r.from.length))
  return rows.map(r => ` ${r.flag} ${r.summary.padEnd(17)} ${r.from.padEnd(w)} -> ${r.to}${r.note ? `  (${r.note})` : ''}\n`).join('')
}
const missing = (url: string) => /^(https?|git|ssh):|^[\w.-]+@/.test(url)
  ? fatal(`repository '${url.replace(/\/?$/, '/')}' not found`)
  : fatal(`'${url}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`)

function urlOf(x: Ctx, name: string): string { return x.repo.config.get(`remote.${name}.url`) ?? name }
function peer(x: Ctx, name: string): Repo {
  const url = urlOf(x, name), r = x.s.locate(url, x.wt.root || x.repo.gitDir)
  if (!r) throw missing(url)
  return r
}

/** Обновляет refs/remotes и теги. Печатает то же, что git fetch. */
function doFetch(x: Ctx, name: string, o: { prune: boolean; tags: boolean; refs: string[]; quiet?: boolean }): void {
  const { s, repo, wt } = x, src = peer(x, name), url = urlOf(x, name), named = repo.remotes().includes(name)
  const before = new Set<string>()
  for (const h of repo.refs.values()) before.add(h)
  const rows: Update[] = []
  const heads = src.list('refs/heads/').map(r => r.slice(11))
  const wanted = o.refs.length ? o.refs : heads
  const fetched: string[] = []
  if (o.prune && named && !o.refs.length) {
    for (const r of repo.list(`refs/remotes/${name}/`)) {
      const b = r.slice(`refs/remotes/${name}/`.length)
      if (b !== 'HEAD' && !heads.includes(b)) { s.deleteRef(repo, r); rows.push({ flag: '-', summary: '[deleted]', from: '(none)', to: `${name}/${b}` }) }
    }
  }
  const range = (a: string, b: string, dots = '..') => `${s.short(a)}${dots}${s.short(b)}`
  const cur = headBranch(wt), up = cur === null ? null : upstreamOf(s, repo, cur)
  for (const spec of wanted) {
    const [from, to] = spec.replace(/^\+/, '').split(':') as [string, string?]
    const b = from.replace(/^refs\/heads\//, '')
    const h = src.refs.get(`refs/heads/${b}`) ?? src.refs.get(`refs/tags/${b}`)
    if (!h) throw fatal(`couldn't find remote ref ${from}`)
    fetched.push(h)
    if (o.refs.length) {
      if (to) {
        const ref = `refs/heads/${to.replace(/^refs\/heads\//, '')}`, old = repo.refs.get(ref)
        s.setRef(repo, ref, h, `fetch ${name} ${spec}: ${old ? 'fast-forward' : 'storing head'}`)
        rows.push(old ? { flag: ' ', summary: range(old, h), from: b, to: shortRef(ref) } : { flag: '*', summary: '[new branch]', from: b, to: shortRef(ref) })
      } else rows.push({ flag: '*', summary: src.refs.has(`refs/heads/${b}`) ? 'branch' : 'tag', from: b, to: 'FETCH_HEAD' })
    }
    if (!named || !src.refs.has(`refs/heads/${b}`)) continue
    const ref = `refs/remotes/${name}/${b}`, old = repo.refs.get(ref)
    if (old === h) continue
    const ff = !old || s.isAncestor(old, h)
    s.setRef(repo, ref, h, `${x.env['GIT_REFLOG_ACTION'] ?? `fetch${o.refs.length ? ` ${name} ${o.refs.join(' ')}` : name === 'origin' ? '' : ` ${name}`}`}: ${!old ? 'storing head' : ff ? 'fast-forward' : 'forced-update'}`)
    rows.push(!old ? { flag: '*', summary: '[new branch]', from: b, to: `${name}/${b}` } : ff ? { flag: ' ', summary: range(old, h), from: b, to: `${name}/${b}` } : { flag: '+', summary: range(old, h, '...'), from: b, to: `${name}/${b}`, note: 'forced update' })
  }
  const main = headRef(src.main)?.replace('refs/heads/', ''), link = `refs/remotes/${name}/HEAD`
  if (named && !o.refs.length && main && repo.refs.has(`refs/remotes/${name}/${main}`) && !repo.symrefs.has(link)) repo.symrefs.set(link, `refs/remotes/${name}/${main}`)
  const reach = s.ancestors([...fetched, ...repo.refs.values()].map(h => s.store.peel(h)))
  for (const r of src.list('refs/tags/')) {
    const h = src.refs.get(r)!
    if (repo.refs.has(r) || (!o.tags && !reach.has(s.store.peel(h)))) continue
    repo.refs.set(r, h)
    rows.push({ flag: '*', summary: '[new tag]', from: shortRef(r), to: shortRef(r) })
  }
  if (!o.refs.length && up?.remote === name) { const h = src.refs.get(up.merge); wt.fetchHead = h ? [h] : [] } else wt.fetchHead = fetched
  if (rows.length && !o.quiet) x.err(`From ${url.replace(/\/+$/, '').replace(/\.git$/, '')}\n${table(rows)}`)
}

const defaultRemote = (x: Ctx): string => {
  const b = headBranch(x.wt)
  return (b !== null ? x.s.config(x.repo, `branch.${b}.remote`) : undefined) ?? (x.repo.remotes().length === 1 ? x.repo.remotes()[0]! : 'origin')
}

export function fetch(x: Ctx, argv: string[]): number {
  const p = parseArgs('fetch', argv, 'all p|prune t|tags n|no-tags f|force q|quiet v|verbose depth= unshallow dry-run multiple')
  if (p.has('depth') || p.has('unshallow') || p.has('dry-run')) throw unsupported('git fetch --depth / --dry-run')
  const prune = p.has('prune') || x.s.configBool(x.repo, 'fetch.prune') === true
  if (!p.args.length && !p.has('all') && !x.repo.remotes().length) return 0
  const list = p.has('all') ? x.repo.remotes() : [p.args[0] ?? defaultRemote(x)]
  for (const r of list) {
    if (p.has('all') && list.length > 1) x.out(`Fetching ${r}\n`)
    doFetch(x, r, { prune, tags: p.has('tags'), refs: p.has('all') ? [] : p.args.slice(1), quiet: p.has('quiet') })
  }
  return 0
}

export function pull(x: Ctx, argv: string[]): number {
  const p = parseArgs('pull', argv, 'r|rebase=? no-rebase ff no-ff ff-only squash no-commit no-edit e|edit autostash no-autostash q|quiet p|prune t|tags all allow-unrelated-histories X|strategy-option= s|strategy= no-stat v|verbose')
  const { s, repo, wt } = x
  const cur = headBranch(wt), up = cur === null ? null : upstreamOf(s, repo, cur)
  const remote = p.args[0] ?? defaultRemote(x), refs = p.args.slice(1)
  if (wt.conflicts.size) throw new GitError("error: Pulling is not possible because you have unmerged files.\nhint: Fix them up in the work tree, and then use 'git add/rm <file>'\nhint: as appropriate to mark resolution and make a commit.\nfatal: Exiting because of an unresolved conflict.")
  if (wt.mergeHeads.length) throw fatal('You have not concluded your merge (MERGE_HEAD exists).\nPlease, commit your changes before you merge.')
  const cfg = s.config(repo, `branch.${cur}.rebase`) ?? s.config(repo, 'pull.rebase')
  const rebaseMode = p.val('rebase') ?? (p.has('no-rebase') ? 'false' : cfg)
  const useRebase = p.has('rebase') ? !['false', 'no'].includes(rebaseMode!) : rebaseMode !== undefined && !['false', 'no'].includes(rebaseMode)
  const auto = p.has('autostash') || s.configBool(repo, useRebase ? 'rebase.autostash' : 'merge.autostash') === true
  if (useRebase && !auto && headHash(repo, wt)) {
    const st = s.status(repo, wt)
    if (st.staged.length || st.unstaged.length) throw new GitError(`error: cannot pull with rebase: ${st.unstaged.length ? 'You have unstaged changes' : 'Your index contains uncommitted changes'}.\n${st.unstaged.length && st.staged.length ? 'error: additionally, your index contains uncommitted changes.\n' : ''}error: Please commit or stash them.`)
  }
  const oldUp = up && repo.ref(up.ref)
  const action = ['pull', ...argv].join(' ')
  if (p.args.length || repo.remotes().length) doFetch({ ...x, env: { ...x.env, GIT_REFLOG_ACTION: action } }, remote, { prune: p.has('prune') || s.configBool(repo, 'fetch.prune') === true, tags: p.has('tags'), refs })
  if (!refs.length && up?.remote !== remote) {
    if (p.args.length) throw new GitError(`You asked to pull from the remote '${remote}', but did not specify\na branch. Because this is not the default configured remote\nfor your current branch, you must specify a branch on the command line.`, 1)
    if (cur === null) throw new GitError("You are not currently on a branch.\nPlease specify which branch you want to merge with.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n", 1)
    throw new GitError(`There is no tracking information for the current branch.\nPlease specify which branch you want to ${useRebase ? 'rebase against' : 'merge with'}.\nSee git-pull(1) for details.\n\n    git pull <remote> <branch>\n\nIf you wish to set tracking information for this branch you can do so with:\n\n    git branch --set-upstream-to=${repo.remotes()[0] ?? '<remote>'}/<branch> ${cur}\n`, 1)
  }
  const other = wt.fetchHead[0]
  if (!other) throw new GitError(`Your configuration specifies to merge with the ref '${up?.merge}'\nfrom the remote, but no such ref was fetched.`, 1)
  if (wt.fetchHead.length > 1) throw unsupported('pull нескольких веток сразу')
  const head = headHash(repo, wt)
  const url = urlOf(x, remote).replace(/\/+$/, '').replace(/\.git$/, '')
  const name = refs[0]?.split(':')[0] ?? up!.merge.slice(11)
  if (head) {
    const diverged = !s.isAncestor(head, other) && !s.isAncestor(other, head)
    const ffCfg = s.config(repo, 'pull.ff')
    const only = p.has('ff-only') || (ffCfg === 'only' && !p.has('rebase') && !p.has('no-rebase') && !p.has('no-ff') && !p.has('ff'))
    if (diverged && only) throw new GitError(`hint: Diverging branches can't be fast-forwarded, you need to either:\nhint:\nhint: \tgit merge --no-ff\nhint:\nhint: or:\nhint:\nhint: \tgit rebase\nhint:\nhint: Disable this message with "git config set advice.diverging false"\nfatal: Not possible to fast-forward, aborting.`)
    if (diverged && rebaseMode === undefined && !p.has('no-ff') && !p.has('ff') && !p.has('squash') && ffCfg === undefined) {
      throw fatal('Need to specify how to reconcile divergent branches.').message && new GitError(`hint: You have divergent branches and need to specify how to reconcile them.\nhint: You can do so by running one of the following commands sometime before\nhint: your next pull:\nhint:\nhint:   git config pull.rebase false  # merge\nhint:   git config pull.rebase true   # rebase\nhint:   git config pull.ff only       # fast-forward only\nhint:\nhint: You can replace "git config" with "git config --global" to set a default\nhint: preference for all repositories. You can also pass --rebase, --no-rebase,\nhint: or --ff-only on the command line to override the configured default per\nhint: invocation.\nfatal: Need to specify how to reconcile divergent branches.`)
    }
    if (useRebase && !s.isAncestor(other, head) && diverged) {
      // Коммиты, которые раньше пришли с сервера и были там переписаны, заново не переносятся.
      const fork = oldUp && !s.isAncestor(oldUp, other) && s.isAncestor(oldUp, head) ? oldUp : null
      // Записи reflog от этого переноса git подписывает командой pull, а не rebase.
      const logs = () => [wt.log, ...(cur === null ? [] : [repo.logs.get(`refs/heads/${cur}`) ?? []])]
      const before = logs().map(l => l.length)
      const result = rebase(x, [...(auto ? ['--autostash'] : []), '--onto', other, fork ?? other])
      logs().forEach((l, i) => { for (const e of l.slice(before[i])) e.message = e.message.replace(/^rebase (?=\()/, `${action} `) })
      return result
    }
  }
  const spec = { ...p, opts: { ...p.opts }, has: (n: string) => p.has(n), val: (n: string) => p.val(n) } as Parsed
  const code = mergeCommit(x, other, name, spec, url)
  const last = wt.log.at(-1)
  if (last?.message.startsWith('pull: ')) { last.message = last.message.replace('pull', action); const l = cur === null ? undefined : repo.logs.get(`refs/heads/${cur}`)?.at(-1); if (l) l.message = last.message }
  return code
}

const noUpstream = (cur: string, remote: string) => fatal(`The current branch ${cur} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream ${remote} ${cur}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`)

export function push(x: Ctx, argv: string[]): number {
  const p = parseArgs('push', argv, 'u|set-upstream f|force force-with-lease=? force-if-includes tags follow-tags d|delete all|branches n|dry-run q|quiet v|verbose no-verify mirror prune atomic o|push-option=')
  const { s, repo, wt } = x
  for (const k of ['mirror', 'prune', 'atomic', 'push-option']) if (p.has(k)) throw unsupported(`git push --${k}`)
  const cur = headBranch(wt)
  const remote = p.args[0] ?? s.config(repo, 'remote.pushDefault') ?? defaultRemote(x)
  if (!repo.remotes().includes(remote) && !s.locate(remote, wt.root || repo.gitDir)) {
    if (!p.args.length && !repo.remotes().length) throw fatal('No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n')
    // Без единого настроенного remote git считает названный основным и сначала требует upstream.
    const needsUpstream = p.args.length === 1 && !repo.remotes().length && cur !== null && !upstreamOf(s, repo, cur) &&
      !p.has('set-upstream') && !s.configBool(repo, 'push.autoSetupRemote') && (s.config(repo, 'push.default') ?? 'simple') === 'simple'
    if (needsUpstream) throw noUpstream(cur, remote)
    throw missing(urlOf(x, remote))
  }
  interface Ref { src: string | null; dst: string; force: boolean; label: string }
  const refs: Ref[] = []
  const specs = p.args.slice(1)
  let autoUp = p.has('set-upstream')
  const branchRef = (name: string): string => {
    if (name === 'HEAD' || name === '@') { if (cur === null) throw fatal('HEAD отсоединён: укажите ветку назначения, git push origin HEAD:<ветка>'); return `refs/heads/${cur}` }
    const full = fullRef(repo, name)
    if (full && /^refs\/(heads|tags)\//.test(full)) return full
    throw new GitError(`error: src refspec ${name} does not match any\nerror: failed to push some refs to '${urlOf(x, remote)}'`, 1)
  }
  if (p.has('delete')) {
    if (!specs.length) throw fatal('--delete doesn\'t make sense without any refs')
    for (const r of specs) refs.push({ src: null, dst: r, force: false, label: '' })
  } else {
    for (const raw of specs) {
      const force = raw.startsWith('+'), spec = raw.replace(/^\+/, '')
      if (spec === 'tag') throw unsupported('git push origin tag <имя>: напишите git push origin <имя>')
      const i = spec.indexOf(':')
      if (i < 0) { const r = branchRef(spec); refs.push({ src: repo.refs.get(r)!, dst: r, force, label: spec === 'HEAD' ? 'HEAD' : shortRef(r) }) } else if (i === 0) refs.push({ src: null, dst: spec.slice(1), force, label: '' })
      else {
        const src = spec.slice(0, i), dst = spec.slice(i + 1)
        const h = resolve(x, src)
        if (!h) throw new GitError(`error: src refspec ${src} does not match any\nerror: failed to push some refs to '${urlOf(x, remote)}'`, 1)
        const srcRef = src === 'HEAD' ? null : fullRef(repo, src)
        refs.push({ src: h, dst: dst.startsWith('refs/') ? dst : `${srcRef?.startsWith('refs/tags/') ? 'refs/tags/' : 'refs/heads/'}${dst}`, force, label: srcRef ? shortRef(srcRef) : src })
      }
    }
    if (p.has('branches')) for (const r of repo.list('refs/heads/')) refs.push({ src: repo.refs.get(r)!, dst: r, force: false, label: shortRef(r) })
    if (p.has('tags')) for (const r of repo.list('refs/tags/')) refs.push({ src: repo.refs.get(r)!, dst: r, force: false, label: shortRef(r) })
    if (!refs.length && !p.has('tags') && !p.has('branches')) {
      if (cur === null) throw fatal(`You are not currently on a branch.\nTo push the history leading to the current (detached HEAD)\nstate now, use\n\n    git push ${remote} HEAD:<name-of-remote-branch>\n`)
      const own = repo.refs.get(`refs/heads/${cur}`), mode = s.config(repo, 'push.default') ?? 'simple'
      if (!own) throw new GitError(`error: src refspec refs/heads/${cur} does not match any\nerror: failed to push some refs to '${urlOf(x, remote)}'`, 1)
      const up = upstreamOf(s, repo, cur)
      if (!up && !autoUp && mode !== 'current' && (p.args.length === 0 || mode === 'upstream') ) {
        if (s.configBool(repo, 'push.autoSetupRemote')) autoUp = true
        else throw noUpstream(cur, remote)
      }
      const same = !up || up.remote !== remote || up.merge === `refs/heads/${cur}`
      if (!same && mode === 'simple') throw fatal(`The upstream branch of your current branch does not match\nthe name of your current branch.  To push to the upstream branch\non the remote, use\n\n    git push ${remote} HEAD:${up.merge.slice(11)}\n\nTo push to the branch of the same name on the remote, use\n\n    git push ${remote} HEAD\n\nTo choose either option permanently, see push.default in 'git help config'.\n\nTo avoid automatically configuring an upstream branch when its name\nwon't match the local branch, see option 'simple' of branch.autoSetupMerge\nin 'git help config'.\n`)
      refs.push({ src: own, dst: mode === 'upstream' && up ? up.merge : `refs/heads/${cur}`, force: false, label: cur })
    }
    if (p.has('follow-tags')) {
      const reach = s.ancestors(refs.map(r => r.src).filter((h): h is string => !!h).map(h => s.store.peel(h)))
      for (const r of repo.list('refs/tags/')) { const h = repo.refs.get(r)!; if (s.store.map.get(h)?.type === 'tag' && reach.has(s.store.peel(h)) && !refs.some(q => q.dst === r)) refs.push({ src: h, dst: r, force: false, label: shortRef(r) }) }
    }
  }
  const target = peer(x, remote), url = urlOf(x, remote)
  if (!p.has('no-verify')) {
    const lines = refs.map(r => `${r.src ? r.dst : '(delete)'} ${r.src ?? ZERO} ${r.dst} ${target.refs.get(r.dst) ?? ZERO}\n`).join('')
    if (hook(x, 'pre-push', [remote, url], lines)) { x.err(`error: failed to push some refs to '${url}'\n`); return 1 }
  }
  const rows: Update[] = [], bad: string[] = []
  const lease = p.val('force-with-lease'), named = repo.remotes().includes(remote)
  for (const r of refs) {
    let dst = r.dst
    if (!dst.startsWith('refs/')) dst = target.refs.has(`refs/heads/${dst}`) ? `refs/heads/${dst}` : target.refs.has(`refs/tags/${dst}`) ? `refs/tags/${dst}` : `refs/heads/${dst}`
    const old = target.refs.get(dst), name = shortRef(dst), isTag = dst.startsWith('refs/tags/'), track = `refs/remotes/${remote}/${name}`
    const reject = (note: string, kind: string) => { rows.push({ flag: '!', summary: kind === 'remote' ? '[remote rejected]' : '[rejected]', from: r.label || name, to: r.label || r.src ? name : name, note }); bad.push(note) }
    if (!r.src) {
      if (!old) { x.err(`error: unable to delete '${r.dst}': remote ref does not exist\n`); bad.push('missing'); continue }
      if (target.main.head === `ref: ${dst}`) { rows.push({ flag: '!', summary: '[remote rejected]', from: name, to: name, note: 'refusing to delete the current branch: ' + dst }); bad.push('current'); continue }
      if (!p.has('dry-run')) { s.deleteRef(target, dst); if (named) s.deleteRef(repo, track) }
      rows.push({ flag: '-', summary: '[deleted]', from: '', to: name })
      continue
    }
    if (old === r.src) continue
    let note: string | undefined, flag = ' '
    if (old) {
      const known = s.has(repo, s.store.peel(old))
      const ff = !isTag && known && s.isAncestor(s.store.peel(old), s.store.peel(r.src))
      if (lease !== undefined && !p.has('force')) {
        const [ref, expect] = lease.split(':') as [string, string?]
        const want = expect ? commitOf(x, expect) : repo.refs.get(track)
        if ((!ref || ref === name) && want !== old) { reject('stale info', ''); continue }
      }
      if (!ff) {
        if (!(p.has('force') || r.force || lease !== undefined)) { reject(isTag ? 'already exists' : known ? 'non-fast-forward' : 'fetch first', ''); continue }
        flag = '+'
        note = 'forced update'
      }
    }
    if (!target.bare && target.main.head === `ref: ${dst}`) {
      x.err(`remote: error: refusing to update checked out branch: ${dst}\nremote: error: By default, updating the current branch in a non-bare repository\nremote: is denied, because it will make the index and work tree inconsistent\nremote: with what you pushed, and will require 'git reset --hard' to match\nremote: the work tree to HEAD.\n`)
      reject('branch is currently checked out', 'remote')
      continue
    }
    if (!p.has('dry-run')) {
      target.refs.set(dst, r.src)
      if (named && !isTag) { if (repo.refs.get(track) !== r.src) s.setRef(repo, track, r.src, 'update by push') }
    }
    rows.push(!old ? { flag: '*', summary: isTag ? '[new tag]' : dst.startsWith('refs/heads/') ? '[new branch]' : '[new reference]', from: r.label, to: name } : { flag, summary: `${s.short(old)}${flag === '+' ? '...' : '..'}${s.short(r.src)}`, from: r.label, to: name, ...(note && { note }) })
  }
  if (rows.length && (!p.has('quiet') || bad.length)) {
    x.err(`To ${url}\n${rows.map(r => r.flag === '-' ? ` - [deleted]         ${r.to}\n` : ` ${r.flag} ${r.summary.padEnd(17)} ${r.from} -> ${r.to}${r.note ? ` (${r.note})` : ''}\n`).join('')}`)
  }
  if (bad.length) {
    x.err(`error: failed to push some refs to '${url}'\n`)
    const own = refs.length === 1 && cur !== null && refs[0]!.dst === `refs/heads/${cur}`
    if (bad.includes('fetch first')) x.err('hint: Updates were rejected because the remote contains work that you do not\nhint: have locally. This is usually caused by another repository pushing to\nhint: the same ref. If you want to integrate the remote changes, use\nhint: \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.\n')
    else if (bad.includes('non-fast-forward')) x.err(own ? 'hint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart. If you want to integrate the remote changes,\nhint: use \'git pull\' before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.\n' : 'hint: Updates were rejected because a pushed branch tip is behind its remote\nhint: counterpart. If you want to integrate the remote changes, use \'git pull\'\nhint: before pushing again.\nhint: See the \'Note about fast-forwards\' in \'git push --help\' for details.\n')
    else if (bad.includes('already exists')) x.err('hint: Updates were rejected because the tag already exists in the remote.\n')
  } else if (!rows.length && !p.has('quiet')) x.err('Everything up-to-date\n')
  if (autoUp && !p.has('dry-run')) {
    for (const r of refs) {
      if (!r.src || !r.dst.startsWith('refs/heads/') || target.refs.get(r.dst) !== r.src) continue
      const local = r.label === 'HEAD' ? cur! : r.label
      if (repo.refs.has(`refs/heads/${local}`)) setUpstream(x, local, `${remote}/${shortRef(r.dst)}`)
    }
  }
  return bad.length ? 1 : 0
}

export function clone(io: Io & { s: State }, argv: string[], run: (argv: string[], cwd: string) => number): number {
  const p = parseArgs('clone', argv, 'b|branch= bare o|origin= recurse-submodules|recursive depth= n|no-checkout q|quiet single-branch mirror no-tags')
  for (const k of ['mirror', 'no-checkout', 'single-branch', 'no-tags']) if (p.has(k)) throw unsupported(`git clone --${k}`)
  if (p.has('depth')) throw unsupported('git clone --depth')
  const { s } = io, [url, dirArg] = p.args as [string?, string?]
  if (!url) throw new GitError('fatal: You must specify a repository to clone.', 129)
  const src = s.locate(url, io.cwd), bare = p.has('bare')
  const name = dirArg ?? basename(url.replace(/\/+$/, '').replace(/\/?\.git$/, '')).replace(/^.*:/, '') + (bare ? '.git' : '')
  const dir = normalizePath(name, io.cwd)
  if (!src) {
    if (/^(https?|ssh|git):|^[\w.-]+@/.test(url)) { io.err(`Cloning into '${name}'...\n`); throw new GitError(`remote: Not Found\nfatal: repository '${url.replace(/\/?$/, '/')}' not found`) }
    throw fatal(`repository '${url}' does not exist`)
  }
  if (s.fs.isFile(dir) || s.fs.list(dir).length) throw fatal(`destination path '${name}' already exists and is not an empty directory.`)
  io.err(`Cloning into ${bare ? 'bare repository ' : ''}'${name}'...\n`)
  const own = bare ? src.main.head.replace('ref: refs/heads/', '') : headBranch(src.main) ?? undefined
  s.fs.mkdirp(dir)
  const repo = s.init(dir, bare, own)
  const o = p.val('origin') ?? 'origin', wt = repo.main
  const full = /^(https?|ssh|git|file):|^[\w.-]+@/.test(url) ? url : normalizePath(url, io.cwd)
  repo.config.set(`remote.${o}.url`, full)
  const heads = src.list('refs/heads/')
  const reach = s.ancestors(heads.map(r => src.refs.get(r)!))
  for (const r of src.list('refs/tags/')) if (reach.has(s.store.peel(src.refs.get(r)!))) repo.refs.set(r, src.refs.get(r)!)
  if (bare) { for (const r of heads) repo.refs.set(r, src.refs.get(r)!); io.err('done.\n'); return 0 }
  repo.config.set(`remote.${o}.fetch`, `+refs/heads/*:refs/remotes/${o}/*`)
  for (const r of heads) repo.refs.set(`refs/remotes/${o}/${r.slice(11)}`, src.refs.get(r)!)
  let want = p.val('branch') ?? own
  const head = own === undefined ? undefined : src.refs.get(`refs/heads/${own}`)
  if (head) repo.symrefs.set(`refs/remotes/${o}/HEAD`, `refs/remotes/${o}/${own}`)
  const asked = p.val('branch')
  if (asked !== undefined && !src.refs.has(`refs/heads/${asked}`) && !src.refs.has(`refs/tags/${asked}`)) { s.fs.remove(dir); s.repos.delete(repo.gitDir); throw fatal(`Remote branch ${asked} not found in upstream ${o}`) }
  const tip = want === undefined ? headHash(src, src.main) : src.refs.get(`refs/heads/${want}`) ?? (asked !== undefined ? s.store.peel(src.refs.get(`refs/tags/${asked}`)!) : undefined)
  if (want !== undefined && !src.refs.has(`refs/heads/${want}`) && tip) want = undefined
  if (!tip) {
    io.err('warning: You appear to have cloned an empty repository.\ndone.\n')
    if (want !== undefined) { repo.config.set(`branch.${want}.remote`, o); repo.config.set(`branch.${want}.merge`, `refs/heads/${want}`); wt.head = `ref: refs/heads/${want}` }
    return 0
  }
  if (want === undefined) { wt.head = tip; s.logHead(repo, wt, null, tip, `clone: from ${full}`) } else {
    wt.head = `ref: refs/heads/${want}`
    s.moveHead(repo, wt, tip, `clone: from ${full}`)
    repo.config.set(`branch.${want}.remote`, o)
    repo.config.set(`branch.${want}.merge`, `refs/heads/${want}`)
  }
  s.switchTree(repo, wt, new Map(), s.store.files(tip), 'checkout', true)
  io.err('done.\n')
  if (p.has('recursive')) return run(['submodule', 'update', '--init', '--recursive'], dir)
  return 0
}

export function remote(x: Ctx, argv: string[]): number {
  const p = parseArgs('remote', argv, 'v|verbose f t|track= m|master= tags push add all a|auto d|delete n')
  const { s, repo } = x, [sub, name, value] = p.args as [string?, string?, string?]
  const need = (n: string | undefined) => { if (!n || !repo.remotes().includes(n)) throw new GitError(`error: No such remote${sub === 'remove' || sub === 'rename' || sub === 'rm' || sub === 'set-url' || sub === 'get-url' ? '' : ':'} '${n ?? ''}'`, 2); return n }
  if (sub === undefined) {
    for (const r of repo.remotes()) {
      const u = repo.config.get(`remote.${r}.url`)!
      x.out(p.has('verbose') ? `${r}\t${u} (fetch)\n${r}\t${repo.config.get(`remote.${r}.pushurl`) ?? u} (push)\n` : `${r}\n`)
    }
    return 0
  }
  if (sub === 'add') {
    if (!name || !value) throw new GitError('usage: git remote add [<options>] <name> <url>', 129)
    checkRefName(name, 'remote')
    if (repo.remotes().includes(name)) throw new GitError(`error: remote ${name} already exists.`, 3)
    repo.config.set(`remote.${name}.url`, value)
    repo.config.set(`remote.${name}.fetch`, `+refs/heads/*:refs/remotes/${name}/*`)
    return p.has('f') ? fetch(x, [name]) : 0
  }
  if (sub === 'remove' || sub === 'rm') {
    need(name)
    repo.config.removeSection('remote', name)
    for (const r of repo.list(`refs/remotes/${name}/`)) { s.deleteRef(repo, r); repo.symrefs.delete(r) }
    for (const c of [...repo.config.sections]) if (c.name === 'branch' && c.items.some(([k, v]) => k === 'remote' && v === name)) { c.items = c.items.filter(([k]) => k !== 'remote' && k !== 'merge'); if (!c.items.length) repo.config.removeSection('branch', c.sub) }
    return 0
  }
  if (sub === 'rename') {
    need(name)
    if (!value) throw new GitError('usage: git remote rename <old> <new>', 129)
    if (repo.remotes().includes(value)) throw fatal(`remote ${value} already exists.`)
    const url = repo.config.sections.find(c => c.name === 'remote' && c.sub === name)!
    url.sub = value
    url.items = url.items.map(([k, v]) => [k, k === 'fetch' ? v.replace(`refs/remotes/${name}/`, `refs/remotes/${value}/`) : v])
    for (const c of repo.config.sections) if (c.name === 'branch') for (const i of c.items) if (i[0] === 'remote' && i[1] === name) i[1] = value
    const moved = (r: string) => r.replace(`refs/remotes/${name}/`, `refs/remotes/${value}/`)
    for (const r of repo.list(`refs/remotes/${name}/`)) {
      const sym = repo.symrefs.get(r)
      if (sym) { repo.symrefs.delete(r); repo.symrefs.set(moved(r), moved(sym)); continue }
      const h = repo.refs.get(r)!, log = repo.logs.get(r)
      repo.refs.delete(r)
      repo.refs.set(moved(r), h)
      if (log) { repo.logs.delete(r); repo.logs.set(moved(r), log); s.logRef(repo, moved(r), h, h, `remote: renamed ${r} to ${moved(r)}`) }
    }
    return 0
  }
  if (sub === 'get-url') { x.out(`${repo.config.get(`remote.${need(name)}.url`)}\n`); return 0 }
  if (sub === 'set-url') {
    need(name)
    if (!value) throw new GitError('usage: git remote set-url [--push] <name> <newurl>', 129)
    repo.config.set(`remote.${name}.${p.has('push') ? 'pushurl' : 'url'}`, value)
    return 0
  }
  if (sub === 'prune') {
    const src = peer(x, need(name)), rows: string[] = []
    for (const r of repo.list(`refs/remotes/${name}/`)) { const b = r.slice(`refs/remotes/${name}/`.length); if (b !== 'HEAD' && !src.refs.has(`refs/heads/${b}`)) { s.deleteRef(repo, r); rows.push(` * [pruned] ${name}/${b}\n`) } }
    if (rows.length) x.out(`Pruning ${name}\nURL: ${urlOf(x, name!)}\n${rows.join('')}`)
    return 0
  }
  if (sub === 'show') {
    if (!name) { for (const r of repo.remotes()) x.out(`${r}\n`); return 0 }
    const src = peer(x, name), url = urlOf(x, name)
    const own = headBranch(src.main)
    x.out(`* remote ${name}\n  Fetch URL: ${url}\n  Push  URL: ${url}\n  HEAD branch: ${own !== null && src.refs.has(`refs/heads/${own}`) ? own : '(unknown)'}\n`)
    const list = [...new Set([...src.list('refs/heads/').map(shortRef), ...repo.list(`refs/remotes/${name}/`).map(r => r.slice(`refs/remotes/${name}/`.length)).filter(b => b !== 'HEAD')])].sort()
    const w = Math.max(0, ...list.map(b => b.length))
    if (list.length) x.out(`  Remote branch${list.length > 1 ? 'es' : ''}:\n${list.map(b => `    ${b.padEnd(w)} ${!src.refs.has(`refs/heads/${b}`) ? `stale (use 'git remote prune' to remove)` : repo.refs.has(`refs/remotes/${name}/${b}`) ? 'tracked' : `new (next fetch will store in remotes/${name})`}\n`).join('')}`)
    const local = repo.list('refs/heads/').map(shortRef).filter(b => upstreamOf(s, repo, b)?.remote === name)
    const lw = Math.max(0, ...local.map(b => b.length))
    if (local.length) x.out(`  Local branch${local.length > 1 ? 'es' : ''} configured for 'git pull':\n${local.map(b => `    ${b.padEnd(lw)} merges with remote ${upstreamOf(s, repo, b)!.merge.slice(11)}\n`).join('')}`)
    const pushes = repo.list('refs/heads/').map(shortRef).filter(b => src.refs.has(`refs/heads/${b}`))
    const pw = Math.max(0, ...pushes.map(b => b.length))
    if (pushes.length) {
      x.out(`  Local ref${pushes.length > 1 ? 's' : ''} configured for 'git push':\n${pushes.map(b => {
        const a = repo.refs.get(`refs/heads/${b}`)!, r = src.refs.get(`refs/heads/${b}`)!
        return `    ${b.padEnd(pw)} pushes to ${b.padEnd(pw)} (${a === r ? 'up to date' : s.has(repo, r) && s.isAncestor(r, a) ? 'fast-forwardable' : 'local out of date'})\n`
      }).join('')}`)
    }
    return 0
  }
  throw unsupported(`git remote ${sub}`)
}

// --- worktree, submodule ---

export function worktree(x: Ctx, argv: string[]): number {
  const p = parseArgs('worktree', argv, 'b= B= d|detach f|force porcelain v|verbose n|dry-run')
  const { s, repo, wt } = x, [sub, path, rev] = p.args as [string?, string?, string?]
  if (sub === 'list') {
    const rows = repo.trees.map(t => {
      const bare = repo.bare && t === repo.main, h = bare ? null : headHash(repo, t), b = headBranch(t)
      return { root: bare ? repo.gitDir : t.root, h, text: bare ? '(bare)' : `${h ? s.short(h) : '0000000'} ${b === null ? '(detached HEAD)' : `[${b}]`}${s.fs.isDir(t.root) ? '' : ' prunable'}`, b }
    })
    const w = Math.max(...rows.map(r => r.root.length))
    for (const r of rows) x.out(p.has('porcelain') ? `worktree ${r.root}\n${r.h ? `HEAD ${r.h}\n${r.b === null ? 'detached' : `branch refs/heads/${r.b}`}` : 'bare'}\n\n` : `${r.root.padEnd(w)}  ${r.text}\n`)
    return 0
  }
  if (sub === 'add') {
    if (!path) throw new GitError('usage: git worktree add [-f] [--detach] [-b <new-branch>] <path> [<commit-ish>]', 129)
    const dir = normalizePath(path, x.cwd)
    if (s.fs.isFile(dir) || s.fs.list(dir).length) throw fatal(`'${path}' already exists`)
    let create = p.val('b') ?? p.val('B'), start = rev ?? 'HEAD', use: string | null = null
    if (!p.has('detach') && create === undefined) {
      const name = rev ?? basename(dir)
      if (repo.refs.has(`refs/heads/${name}`)) { use = name; start = name } else if (rev === undefined) create = name
      else {
        const remotes = repo.remotes().filter(r => repo.refs.has(`refs/remotes/${r}/${name}`))
        if (remotes.length === 1 && !resolve(x, rev)) { create = name; start = `${remotes[0]}/${name}` }
      }
    }
    const h = commitOf(x, start, () => fatal(`invalid reference: ${start}`))
    if (use !== null) {
      const other = repo.trees.find(t => t.head === `ref: refs/heads/${use}` && !(repo.bare && t === repo.main))
      if (other && !p.has('force')) throw fatal(`'${use}' is already used by worktree at '${other.root}'`)
      x.err(`Preparing worktree (checking out '${use}')\n`)
    } else if (create !== undefined) {
      checkRefName(create, 'branch')
      const old = repo.refs.get(`refs/heads/${create}`)
      if (old && !p.has('B')) throw fatal(`a branch named '${create}' already exists`)
      x.err(old ? `Preparing worktree (resetting branch '${create}'; was at ${s.short(old)})\n` : `Preparing worktree (new branch '${create}')\n`)
      s.setRef(repo, `refs/heads/${create}`, h, `branch: Created from ${start}`)
      if (fullRef(repo, start)?.startsWith('refs/remotes/')) setUpstream(x, create, start)
    } else x.err(`Preparing worktree (detached HEAD ${s.short(h)})\n`)
    const t = s.addWorktree(repo, dir, use ?? create !== undefined ? `ref: refs/heads/${use ?? create}` : h)
    s.switchTree(repo, t, new Map(), s.store.files(h), 'checkout', true)
    s.logHead(repo, t, null, h, '')
    x.out(`HEAD is now at ${s.short(h)} ${s.subject(h)}\n`)
    return 0
  }
  if (sub === 'remove') {
    const dir = normalizePath(path ?? '', x.cwd), t = repo.trees.find(q => q.root === dir || q.id === path)
    if (!path || !t) throw fatal(`'${path}' is not a working tree`)
    if (t === repo.main) throw fatal(`'${path}' is a main working tree`)
    if (s.fs.isDir(t.root)) {
      const st = s.status(repo, t)
      if (!p.has('force') && (st.staged.length || st.unstaged.length || st.untracked.length || t.conflicts.size)) throw fatal(`'${path}' contains modified or untracked files, use --force to delete it`)
      s.fs.remove(t.root)
    }
    s.fs.remove(t.gitDir)
    repo.trees.splice(repo.trees.indexOf(t), 1)
    return 0
  }
  if (sub === 'prune') {
    for (const t of repo.trees.slice(1)) {
      if (s.fs.isDir(t.root)) continue
      if (p.has('verbose') || p.has('dry-run')) x.err(`Removing worktrees/${t.id}: gitdir file points to non-existent location\n`)
      if (!p.has('dry-run')) { repo.trees.splice(repo.trees.indexOf(t), 1); s.fs.remove(t.gitDir) }
    }
    return 0
  }
  void wt
  throw sub === undefined ? new GitError('usage: git worktree add|list|remove|prune', 129) : unsupported(`git worktree ${sub}`)
}

export function submodule(x: Ctx, argv: string[], run: (argv: string[], cwd: string) => number): number {
  const { s, repo, wt } = x
  const file = `${wt.root}/.gitmodules`
  const modules = () => {
    const c = Config.parse(s.fs.read(file) ?? '')
    return c.sections.filter(q => q.name === 'submodule').map(q => ({ name: q.sub!, path: c.get(`submodule.${q.sub}.path`)!, url: c.get(`submodule.${q.sub}.url`)! }))
  }
  const sub = argv[0] && !argv[0].startsWith('-') ? argv[0] : 'status'
  const p = parseArgs(`submodule ${sub}`, sub === 'foreach' ? [] : argv.slice(argv[0] === sub ? 1 : 0), 'init recursive remote b|branch= name= f|force q|quiet')
  if (p.has('remote') || p.has('branch') || p.has('name')) throw unsupported('submodule --remote / --branch / --name')
  if (sub === 'add') {
    const [url, pathArg] = p.args as [string?, string?]
    if (!url) throw new GitError('usage: git submodule add <repository> [<path>]', 1)
    const path = pathArg?.replace(/\/$/, '') ?? basename(url.replace(/\/+$/, '').replace(/\.git$/, ''))
    if (wt.index.has(path)) throw fatal(`'${path}' already exists in the index`)
    const code = run(['clone', url, `${wt.root}/${path}`], wt.root)
    if (code) return code
    const c = Config.parse(s.fs.read(file) ?? '')
    c.set(`submodule.${path}.path`, path)
    c.set(`submodule.${path}.url`, url)
    s.fs.write(file, c.toString())
    repo.config.set(`submodule.${path}.url`, url)
    repo.config.set(`submodule.${path}.active`, 'true')
    return run(['add', '.gitmodules', path], wt.root)
  }
  const wanted = modules().filter(m => !p.args.length || p.args.some(a => pathMatcher(x, [a])(m.path)))
  const inner = (path: string) => { const f = s.find(`${wt.root}/${path}`); return f && f.wt !== wt ? f : null }
  if (sub === 'status') {
    for (const m of wanted) {
      const e = wt.index.get(m.path)
      if (!e) continue
      const f = inner(m.path), h = f && headHash(f.repo, f.wt), b = f && (headBranch(f.wt) !== null ? `heads/${headBranch(f.wt)}` : shortRef(f.repo.list('refs/').find(r => f.repo.ref(r) === h) ?? '').replace(/^(\w+\/HEAD)$/, 'remotes/$1') || s.short(h!))
      x.out(`${!f ? '-' : h === e.hash ? ' ' : '+'}${h ?? e.hash} ${m.path}${f ? ` (${b})` : ''}\n`)
    }
    return 0
  }
  if (sub === 'init' || sub === 'update') {
    if (sub === 'init' || p.has('init')) {
      for (const m of wanted) {
        if (repo.config.get(`submodule.${m.name}.url`)) continue
        repo.config.set(`submodule.${m.name}.active`, 'true')
        repo.config.set(`submodule.${m.name}.url`, m.url)
        x.err(`Submodule '${m.name}' (${m.url}) registered for path '${m.path}'\n`)
      }
      if (sub === 'init') return 0
    }
    for (const m of wanted) {
      const e = wt.index.get(m.path)
      if (!e || !repo.config.get(`submodule.${m.name}.url`)) continue
      if (!inner(m.path)) { const code = run(['clone', repo.config.get(`submodule.${m.name}.url`)!, `${wt.root}/${m.path}`], wt.root); if (code) return code }
      const f = inner(m.path)!
      if (headHash(f.repo, f.wt) !== e.hash || headBranch(f.wt) !== null) {
        const quiet: Ctx = { ...x, repo: f.repo, wt: f.wt, cwd: f.wt.root, out: () => undefined, err: () => undefined }
        checkout(quiet, [e.hash])
        x.out(`Submodule path '${m.path}': checked out '${e.hash}'\n`)
      }
      if (p.has('recursive') && s.fs.isFile(`${wt.root}/${m.path}/.gitmodules`)) { const code = run(['submodule', 'update', '--init', '--recursive'], f.wt.root); if (code) return code }
    }
    return 0
  }
  if (sub === 'foreach') {
    for (const m of modules()) {
      if (!inner(m.path)) continue
      x.out(`Entering '${m.path}'\n`)
      const code = x.shell(argv.slice(1).join(' '), [], `${wt.root}/${m.path}`)
      if (code) return code
    }
    return 0
  }
  throw unsupported(`git submodule ${sub}`)
}

// --- config, reflog, служебные ---

export function config(io: Io & { s: State }, repo: Repo | null, argv: string[]): number {
  let args = argv
  const verbs = ['list', 'get', 'set', 'unset']
  const verb = verbs.includes(args[0] ?? '') ? args[0]! : null
  if (verb) args = args.slice(1)
  const p = parseArgs('config', args, 'global local system l|list get get-all unset unset-all add show-origin show-scope e|edit type= bool all name-only default= remove-section')
  const { s } = io
  if (p.has('edit') || p.has('system')) throw unsupported('git config --edit / --system')
  const action = verb ?? (p.has('list') ? 'list' : p.has('unset') || p.has('unset-all') ? 'unset' : p.has('get') || p.has('get-all') ? 'get' : p.has('remove-section') ? 'remove-section' : p.has('add') || p.args.length > 1 ? 'set' : 'get')
  const scopes: [string, Config, string][] = []
  if (!p.has('local')) scopes.push(['global', s.global, `${HOME}/.gitconfig`])
  if (!p.has('global') && repo) scopes.push(['local', repo.config, '.git/config'])
  if (!repo && p.has('local')) throw fatal('--local can only be used inside a git repository')
  const [key, value] = p.args as [string?, string?]
  const prefix = (name: string, f: string) => `${p.has('show-scope') ? `${name}\t` : ''}${p.has('show-origin') ? `file:${f}\t` : ''}`
  if (action === 'list') { for (const [n, c, f] of scopes) for (const [k, v] of c.entries()) x1(`${prefix(n, f)}${k}${p.has('name-only') ? '' : `=${v}`}\n`); return 0 }
  function x1(t: string) { io.out(t) }
  if (!key) throw new GitError('usage: git config [<options>]', 129)
  if (action === 'get') {
    const all = scopes.flatMap(([n, c, f]) => c.getAll(key).map(v => `${prefix(n, f)}${v}\n`))
    if (!all.length) { if (p.val('default') !== undefined) { io.out(`${p.val('default')}\n`); return 0 } return 1 }
    io.out(p.has('get-all') || p.has('all') ? all.join('') : all.at(-1)!)
    return 0
  }
  if (!repo && !p.has('global')) throw fatal('not in a git directory')
  const target = p.has('global') ? s.global : repo!.config
  if (!/^[A-Za-z][\w-]*\.(?:.*\.)?[A-Za-z][\w-]*$/.test(key) && action !== 'remove-section') throw new GitError(`error: ${key.includes('.') ? 'invalid key' : 'key does not contain a section'}: ${key}`, key.includes('.') ? 1 : 2)
  if (action === 'unset') { if (!target.unset(key)) return 5 } else if (action === 'remove-section') target.removeSection(key.split('.')[0]!, key.split('.').slice(1).join('.') || undefined)
  else target.set(key, value ?? '', p.has('add'))
  if (p.has('global')) s.syncGlobal()
  return 0
}

export function reflog(x: Ctx, argv: string[]): number {
  const sub = argv[0] === 'show' || argv[0] === 'expire' || argv[0] === 'delete' || argv[0] === 'exists' ? argv[0] : null
  if (sub && sub !== 'show') throw unsupported(`git reflog ${sub}`)
  const p = parseArgs('reflog', sub ? argv.slice(1) : argv, 'n|max-count= date= oneline all decorate=? no-decorate', 'max-count')
  const { s, repo, wt } = x, name = p.args[0] ?? 'HEAD'
  const ref = name === 'HEAD' ? null : fullRef(repo, name)
  if (name !== 'HEAD' && !ref) throw fatal(`ambiguous argument '${name}': unknown revision or path not in the working tree.`)
  const log = ref ? repo.logs.get(ref) ?? [] : wt.log
  const date = p.val('date')
  const deco = decorated(x, p.has('no-decorate'))
  log.toReversed().slice(0, p.has('max-count') ? Number(p.val('max-count')) : undefined).forEach((e, i) => {
    x.out(`${s.short(e.new)}${deco(e.new)} ${name}@{${date ? formatDate(e.who, date, s.clock) : i}}: ${e.message}\n`)
  })
  return 0
}
import { decorations } from './show.ts'
const decorated = (x: Ctx, off: boolean) => { const d = off ? new Map<string, string[]>() : decorations(x); return (h: string) => d.has(h) ? ` (${d.get(h)!.join(', ')})` : '' }

export function plumbing(x: Ctx, cmd: string, argv: string[]): number {
  const { s, repo, wt } = x
  switch (cmd) {
    case 'rev-parse': {
      const p = parseArgs(cmd, argv, 'short=? abbrev-ref verify show-toplevel git-dir is-inside-work-tree is-bare-repository show-prefix symbolic-full-name q|quiet')
      if (p.has('show-toplevel')) x.out(`${wt.root}\n`)
      if (p.has('git-dir')) x.out(x.cwd === wt.root ? '.git\n' : `${wt.gitDir}\n`)
      if (p.has('is-inside-work-tree')) x.out(`${!repo.bare}\n`)
      if (p.has('is-bare-repository')) x.out(`${repo.bare}\n`)
      if (p.has('show-prefix')) x.out(x.cwd === wt.root ? '\n' : `${x.cwd.slice(wt.root.length + 1)}/\n`)
      for (const a of p.args) {
        if (p.has('abbrev-ref') || p.has('symbolic-full-name')) {
          let ref = a === 'HEAD' || a === '@' ? headRef(wt) ?? 'HEAD' : fullRef(repo, a)
          const up = /^(.*)@\{(?:u|upstream)\}$/.exec(a)
          if (up) { const b = up[1] || headBranch(wt)!, u = upstreamOf(s, repo, b); if (!u) throw fatal(`no upstream configured for branch '${b}'`); ref = u.ref }
          if (ref) { x.out(`${p.has('abbrev-ref') ? shortRef(ref) : ref}\n`); continue }
        }
        const h = resolve(x, a)
        if (!h) { if (p.has('quiet')) return 1; throw p.has('verify') ? fatal('Needed a single revision') : fatal(`ambiguous argument '${a}': unknown revision or path not in the working tree.\nUse '--' to separate paths from revisions, like this:\n'git <command> [<revision>...] -- [<file>...]'`) }
        x.out(`${p.has('short') ? p.val('short') ? h.slice(0, Number(p.val('short'))) : s.short(h) : h}\n`)
      }
      return 0
    }
    case 'rev-list': {
      const p = parseArgs(cmd, argv, 'count all n|max-count= no-merges merges first-parent reverse left-right', 'max-count')
      const r = parseRange(x, p.args, p.paths, { all: p.has('all') })
      let l = walk(x, { include: r.include, exclude: r.exclude, firstParent: p.has('first-parent'), ...(r.paths.length && { match: pathMatcher(x, r.paths) }) })
        .filter(h => { const n = s.store.commit(h).parents.length; return !(p.has('no-merges') && n > 1) && !(p.has('merges') && n < 2) })
      if (p.has('max-count')) l = l.slice(0, Number(p.val('max-count')))
      if (p.has('left-right')) {
        if (!r.symmetric || !p.has('count')) throw unsupported('rev-list --left-right без --count и a...b')
        const left = s.ancestors([r.symmetric[0]])
        x.out(`${l.filter(h => left.has(h)).length}\t${l.filter(h => !left.has(h)).length}\n`)
        return 0
      }
      if (p.has('reverse')) l.reverse()
      x.out(p.has('count') ? `${l.length}\n` : l.map(h => `${h}\n`).join(''))
      return 0
    }
    case 'ls-files': {
      const p = parseArgs(cmd, argv, 's|stage u|unmerged o|others m|modified d|deleted c|cached i|ignored exclude-standard error-unmatch')
      const specs = [...p.args, ...(p.paths ?? [])], match = pathMatcher(x, specs.length ? specs : ['.'])
      const q = (f: string) => s.quote(repo, x.cwd === wt.root ? f : f.slice(x.cwd.length - wt.root.length))
      if (p.has('others')) {
        const st = s.status(repo, wt), ign = s.ignore(repo, wt)
        for (const f of st.work.keys()) if (!wt.index.has(f) && !wt.conflicts.has(f) && match(f) && (!p.has('exclude-standard') || ign.ignored(f) === p.has('ignored'))) x.out(`${q(f)}\n`)
        return 0
      }
      if (p.has('modified') || p.has('deleted')) { for (const c of s.status(repo, wt).unstaged) if (match(c.path) && (p.has('modified') || c.status === 'D')) x.out(`${q(c.path)}\n`); return 0 }
      const rows: [string, string][] = []
      if (!p.has('unmerged')) for (const [f, e] of wt.index) rows.push([f, `${e.mode} ${e.hash} 0\t${q(f)}\n`])
      for (const [f, c] of wt.conflicts) for (const n of [1, 2, 3] as const) if (c[n]) rows.push([f, `${c[n].mode} ${c[n].hash} ${n}\t${q(f)}\n`])
      const hit = rows.filter(r => match(r[0])).sort((a, b) => cmp(a[0], b[0]))
      if (p.has('error-unmatch') && !hit.length) throw new GitError(`error: pathspec '${specs[0]}' did not match any file(s) known to git\nDid you forget to 'git add'?`, 1)
      for (const [f, line] of hit) x.out(p.has('stage') || p.has('unmerged') ? line : `${q(f)}\n`)
      return 0
    }
    case 'ls-tree': {
      const p = parseArgs(cmd, argv, 'r name-only name-status t l|long')
      const spec = p.args[0]
      if (!spec) throw new GitError('usage: git ls-tree [<options>] <tree-ish> [<path>...]', 129)
      const h = resolve(x, spec), o = h && s.store.map.get(s.store.peel(h))
      if (!o || o.type === 'blob') throw fatal(h ? 'not a tree object' : `Not a valid object name ${spec}`)
      const tree = o.type === 'commit' ? o.tree : s.store.peel(h)
      const rows = p.has('r') ? [...s.store.flat(tree)].map(([name, e]) => ({ name, ...e })) : (s.store.map.get(tree) as { entries: { name: string; mode: string; hash: string }[] }).entries
      const paths = p.args.slice(1).map(a => a.replace(/\/$/, ''))
      for (const e of rows) {
        if (paths.length && !paths.some(a => e.name === a || e.name.startsWith(`${a}/`))) continue
        const type = e.mode === '040000' ? 'tree' : e.mode === '160000' ? 'commit' : 'blob'
        x.out(p.has('name-only') || p.has('name-status') ? `${s.quote(repo, e.name)}\n` : `${e.mode} ${type} ${e.hash}${p.has('long') ? ` ${(type === 'blob' ? String(s.store.size(e.hash)) : '-').padStart(7)}` : ''}\t${s.quote(repo, e.name)}\n`)
      }
      return 0
    }
    case 'cat-file': {
      const p = parseArgs(cmd, argv, 'p t s e')
      const spec = p.args.at(-1), h = spec === undefined ? null : resolve(x, spec), o = h && s.store.map.get(h)
      if (!o) { if (p.has('e')) return 1; throw fatal(`Not a valid object name ${spec ?? ''}`) }
      if (p.has('e')) return 0
      if (p.has('t')) x.out(`${o.type}\n`)
      else if (p.has('s')) x.out(`${s.store.size(h)}\n`)
      else if (o.type === 'tree') return plumbing(x, 'ls-tree', [h])
      else x.out(new TextDecoder().decode(ObjectStore.body(o)))
      return 0
    }
    case 'hash-object': {
      const p = parseArgs(cmd, argv, 'w stdin t=')
      const texts = p.has('stdin') ? [x.stdin ?? ''] : p.args.map(a => { const t = s.fs.read(s.fs.resolve(a, x.cwd)); if (t === undefined) throw fatal(`could not open '${a}' for reading: No such file or directory`); return t })
      for (const t of texts) x.out(`${s.store.blob(t)}\n`)
      return 0
    }
    case 'merge-base': {
      const p = parseArgs(cmd, argv, 'is-ancestor a|all')
      if (p.args.length !== 2) throw unsupported('merge-base не для двух ревизий')
      const [a, b] = p.args.map(q => commitOf(x, q, () => fatal(`Not a valid object name ${q}`))) as [string, string]
      if (p.has('is-ancestor')) return s.isAncestor(a, b) ? 0 : 1
      const l = s.mergeBases(a, b)
      x.out(l.slice(0, p.has('all') ? undefined : 1).map(h => `${h}\n`).join(''))
      return l.length ? 0 : 1
    }
    case 'shortlog': {
      const p = parseArgs(cmd, argv, 's|summary n|numbered e|email all')
      const r = parseRange(x, p.args, p.paths, { all: p.has('all') }), by = new Map<string, string[]>()
      for (const h of walk(x, { include: r.include, exclude: r.exclude })) { const a = s.store.commit(h).author, k = p.has('email') ? `${a.name} <${a.email}>` : a.name; by.set(k, [s.subject(h), ...(by.get(k) ?? [])]) }
      const rows = [...by].sort((a, b) => p.has('numbered') ? b[1].length - a[1].length || cmp(a[0], b[0]) : cmp(a[0], b[0]))
      for (const [k, l] of rows) x.out(p.has('summary') ? `${String(l.length).padStart(6)}\t${k}\n` : `${k} (${l.length}):\n${l.map(t => `      ${t}\n`).join('')}\n`)
      return 0
    }
    case 'describe': {
      const p = parseArgs(cmd, argv, 'tags always long abbrev= dirty=? exact-match all')
      const h = commitOf(x, p.args[0] ?? 'HEAD')
      const tags = new Map<string, string>()
      for (const r of repo.list('refs/tags/')) { const t = repo.refs.get(r)!; if (p.has('tags') || s.store.map.get(t)?.type === 'tag') tags.set(s.store.peel(t), shortRef(r)) }
      const dirty = p.has('dirty') && (() => { const st = s.status(repo, wt); return st.staged.length + st.unstaged.length > 0 })() ? p.val('dirty') || '-dirty' : ''
      const all = s.ancestors([h])
      let best: [string, number] | null = null
      for (const [c, t] of tags) if (all.has(c)) { const own = s.ancestors([c]), n = [...all].filter(q => !own.has(q)).length; if (!best || n < best[1]) best = [t, n] }
      if (!best || (p.has('exact-match') && best[1])) {
        if (p.has('always') && !best) { x.out(`${s.short(h)}${dirty}\n`); return 0 }
        throw fatal(best ? `no tag exactly matches '${h}'` : repo.list('refs/tags/').length && !p.has('tags') ? `No annotated tags can describe '${h}'.\nHowever, there were unannotated tags: try --tags.` : 'No names found, cannot describe anything.')
      }
      x.out(`${best[0]}${best[1] || p.has('long') ? p.val('abbrev') === '0' ? '' : `-${best[1]}-g${s.short(h)}` : ''}${dirty}\n`)
      return 0
    }
    case 'symbolic-ref': {
      const p = parseArgs(cmd, argv, 'short q|quiet')
      const [name, value] = p.args as [string?, string?]
      if (name !== 'HEAD') { const v = name && repo.symrefs.get(name); if (v && value === undefined) { x.out(`${p.has('short') ? shortRef(v) : v}\n`); return 0 } throw fatal(`ref ${name ?? ''} is not a symbolic ref`) }
      if (value !== undefined) { if (!value.startsWith('refs/')) throw fatal('Refusing to point HEAD outside of refs/'); wt.head = `ref: ${value}`; return 0 }
      const r = headRef(wt)
      if (!r) throw fatal('ref HEAD is not a symbolic ref')
      x.out(`${p.has('short') ? shortRef(r) : r}\n`)
      return 0
    }
    case 'update-ref': {
      const p = parseArgs(cmd, argv, 'd m=')
      const [ref, value] = p.args as [string?, string?]
      if (!ref) throw new GitError('usage: git update-ref [-d] <refname> [<new-oid>]', 129)
      const full = ref === 'HEAD' ? headRef(wt) ?? 'HEAD' : ref
      if (!full.startsWith('refs/')) throw fatal(`update_ref failed for ref '${ref}': refusing to update ref with bad name '${ref}'`)
      if (p.has('d')) s.deleteRef(repo, full)
      else if (ref === 'HEAD') s.moveHead(repo, wt, commitOf(x, value ?? ''), p.val('m') ?? '')
      else s.setRef(repo, full, resolve(x, value ?? '') ?? (() => { throw fatal(`${value}: not a valid SHA1`) })(), p.val('m') ?? '')
      return 0
    }
    case 'show-ref': {
      const p = parseArgs(cmd, argv, 'heads|branches tags verify q|quiet head')
      const l = repo.list('refs/').filter(r => (!p.has('branches') && !p.has('tags')) || (p.has('branches') && r.startsWith('refs/heads/')) || (p.has('tags') && r.startsWith('refs/tags/')))
        .filter(r => !p.args.length || p.args.some(a => r === a || r.endsWith(`/${a}`)))
      if (!p.has('quiet')) for (const r of l) x.out(`${repo.ref(r)} ${r}\n`)
      return l.length ? 0 : 1
    }
    case 'for-each-ref': {
      const p = parseArgs(cmd, argv, 'format= sort= count=')
      if (p.has('sort') || p.has('count')) throw unsupported('for-each-ref --sort / --count')
      for (const r of repo.list('refs/').filter(q => !p.args.length || p.args.some(a => q === a || q.startsWith(`${a.replace(/\/$/, '')}/`) || globToRegExp(a).test(q)))) {
        const h = repo.ref(r)!, type = s.store.map.get(h)!.type
        const f = p.val('format')
        x.out(f === undefined ? `${h} ${type}\t${r}\n` : `${f.replace(/%\(([^)]+)\)/g, (all, k: string) => {
          const v = { refname: r, 'refname:short': shortRef(r), objectname: h, 'objectname:short': s.short(h), objecttype: type, subject: s.subject(s.store.peel(h)) }[k]
          if (v === undefined) throw unsupported(`поле ${all}`)
          return v
        })}\n`)
      }
      return 0
    }
    case 'check-ignore': {
      const p = parseArgs(cmd, argv, 'v|verbose q|quiet n|non-matching no-index')
      const ign = s.ignore(repo, wt)
      let hit = false
      for (const a of p.args) {
        const full = s.fs.resolve(a, x.cwd), rel = full.slice(wt.root.length + 1)
        if (!p.has('no-index') && wt.index.has(rel)) continue
        const r = ign.rule(rel, s.fs.isDir(full) || a.endsWith('/'))
        if (!r || (r.negate && !p.has('verbose'))) continue
        hit = true
        if (!p.has('quiet')) x.out(p.has('verbose') ? `${r.source}:${r.line}:${r.text}\t${a}\n` : `${a}\n`)
      }
      return hit ? 0 : 1
    }
    case 'grep': {
      const p = parseArgs(cmd, argv, 'n|line-number i|ignore-case l|files-with-matches c|count q|quiet E|extended-regexp w|word-regexp F|fixed-strings e= cached')
      const args = [...p.args], pattern = p.val('e') ?? args.shift()
      if (pattern === undefined) throw fatal('no pattern given')
      const rev = args[0] !== undefined && resolve(x, args[0]) ? args.shift()! : null
      const specs = [...args, ...(p.paths ?? [])], match = specs.length ? pathMatcher(x, specs) : () => true
      let re = p.has('fixed-strings') ? new RegExp(pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), p.has('ignore-case') ? 'i' : '') : posixRegExp(pattern, p.has('extended-regexp'), p.has('ignore-case') ? 'i' : '')
      if (p.has('word-regexp')) re = new RegExp(`(?<![\\p{L}\\d_])(?:${re.source})(?![\\p{L}\\d_])`, `${re.flags}u`)
      const files = rev ? [...s.store.files(commitOf(x, rev))].map(([f, e]) => [f, s.store.text(e.hash)] as const) : [...wt.index.keys(), ...wt.conflicts.keys()].sort(cmp).map(f => [f, s.fs.read(`${wt.root}/${f}`) ?? ''] as const)
      let found = false
      for (const [f, t] of files) {
        if (!match(f)) continue
        const lines = t.replace(/\n$/, '').split('\n').map((l, i) => [l, i + 1] as const).filter(([l]) => re.test(l))
        if (!lines.length) continue
        found = true
        const name = rev ? `${rev}:${f}` : f
        if (p.has('quiet')) continue
        if (p.has('files-with-matches')) x.out(`${name}\n`)
        else if (p.has('count')) x.out(`${name}:${lines.length}\n`)
        else for (const [l, n] of lines) x.out(`${name}:${p.has('line-number') ? `${n}:` : ''}${l}\n`)
      }
      return found ? 0 : 1
    }
    default: throw new GitError(`git: '${cmd}' is not a git command. See 'git --help'.`, 1)
  }
}
export { longStatus, byteLength }
