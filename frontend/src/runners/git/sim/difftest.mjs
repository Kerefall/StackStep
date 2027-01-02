// Сверка симулятора с настоящим git: node difftest.mjs [фильтр]. Каждый сценарий выполняется в обоих,
// сравниваются вывод, коды, файлы, индекс, ссылки и хеши.
import { execFileSync, spawnSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Session } from './index.ts'

const git = execFileSync('which', ['git'], { encoding: 'utf8' }).trim()
const [filter] = process.argv.slice(2)
const dir = new URL('./difftest/', import.meta.url)
let bad = 0, total = 0
for (const file of readdirSync(dir).filter(f => f.endsWith('.sh')).sort()) {
  for (const part of readFileSync(new URL(file, dir), 'utf8').split(/^#### /m).slice(1)) {
    const nl = part.indexOf('\n'), name = `${file}: ${part.slice(0, nl)}`
    if (filter && !name.includes(filter)) continue
    total++
    const problems = compare(part.slice(nl + 1))
    if (problems.length) { bad++; console.log(`✗ ${name}\n${problems.slice(0, 4).join('\n')}\n`) }
  }
}
console.log(`сценариев: ${total}, расхождений: ${bad}`)
process.exit(bad ? 1 : 0)

function compare(script) {
  const root = mkdtempSync(join(tmpdir(), 'gitsim-'))
  try {
    const home = join(root, 'home/student'), bin = join(root, 'bin')
    mkdirSync(join(home, 'project'), { recursive: true }); mkdirSync(bin); mkdirSync(join(root, 'remotes'))
    writeFileSync(join(home, '.gitconfig'), '[user]\n\tname = Student\n\temail = student@example.com\n[init]\n\tdefaultBranch = main\n[log]\n\tdecorate = short\n[protocol "file"]\n\tallow = always\n')
    writeFileSync(join(root, 'clock'), '1768460400')
    // Часы как в симуляторе: +60 секунд на команду git. План rebase приходит через heredoc.
    writeFileSync(join(bin, 'git'), `#!/bin/bash
if [ -z "$GITSIM" ]; then
  t=$(( $(cat '${root}/clock') + 60 )); echo $t > '${root}/clock'
  export GITSIM=1 GIT_COMMITTER_DATE="$t +0300" GIT_AUTHOR_DATE="$t +0300"
  case " $* " in *" rebase -i"*|*" rebase --interactive"*) cat > '${root}/plan'; export GIT_SEQUENCE_EDITOR='node "${root}/plan.mjs"';; esac
fi
exec ${git} "$@"
`)
    chmodSync(join(bin, 'git'), 0o755)
    writeFileSync(join(root, 'plan.mjs'), `import { readFileSync, writeFileSync } from 'node:fs'
const f = process.argv[2], todo = readFileSync(f, 'utf8').split('\\n').filter(l => /^(pick|fixup|squash) /.test(l)), out = []
for (const l of readFileSync(${JSON.stringify(join(root, 'plan'))}, 'utf8').split('\\n').filter(l => l.trim())) {
  const [a, id, ...rest] = l.split(' ')
  if (!/^\\d+$/.test(id ?? '')) { out.push(l); continue }
  const hash = todo[id - 1].split(' ').slice(1).join(' ')
  if (a === 'reword') out.push('pick ' + hash, "exec GIT_EDITOR=: git commit -q --amend -m '" + rest.join(' ') + "'")
  else out.push(a + ' ' + hash)
}
writeFileSync(f, out.join('\\n') + '\\n')`)
    const env = { PATH: `${bin}:${process.env.PATH}`, HOME: home, TZ: 'UTC-3', GIT_EDITOR: ':', GIT_PAGER: 'cat', GIT_CONFIG_NOSYSTEM: '1', GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' }
    const s = new Session(), out = []
    // Симулятор работает по тем же путям, что git: адреса попадают в сообщения слияний.
    s.state.fs.mkdirp(join(root, 'home/student/project')); s.state.fs.mkdirp(join(root, 'remotes')); s.cwd = join(root, 'home/student/project')
    script = script.replace(/(^|\s)\/(remotes|home)\//g, `$1${root}/$2/`)
// eslint-disable-next-line no-control-regex
    const fix = t => t.replaceAll(`/private${root}`, '').replaceAll(root, '').replace(/^Rebasing \(\d+\/\d+\)\r/gm, '').replace(/\r\x1b\[K|\x1b\[K/g, '').replace(/[ \t]+$/gm, '')
      .replace(/(Not Committed Yet) .*? \+0300/g, '$1').replace(/^core\.(ignorecase|precomposeunicode)=.*\n/gm, '').replace(/^\n?The most similar command[^]*$/m, '')
    let cwd = '/home/student/project'
    const same = (what, a, b) => { if (a !== b) out.push(`--- ${what}\nсимулятор:\n${a}\ngit:\n${b}`) }
    const real = cmd => spawnSync('/bin/bash', ['-c', `cd '${root}${cwd}' || exit 99\n${cmd}\nc=$?; pwd > '${root}/cwd'; exit $c`], { encoding: 'utf8', env })
    const commands = []
    for (const r of s.script(script)) commands.push(r)
    for (const r of commands) {
      const quiet = r.input.startsWith('~')
      const q = real(r.input)
      const a = { 1: '', 2: '' }
      for (const c of r.chunks) a[c.fd] += c.text
      if (!quiet) {
        same(`${r.input} (stdout)`, fix(a[1]), fix(q.stdout))
        same(`${r.input} (stderr)`, fix(a[2]), fix(q.stderr))
        if (r.code !== q.status) out.push(`--- ${r.input}: код ${r.code}, у git ${q.status}`)
      }
      if (existsSync(join(root, 'cwd'))) cwd = fix(readFileSync(join(root, 'cwd'), 'utf8').trim()) || '/'
    }
    // Итоговое состояние каждого репозитория.
    for (const repo of s.state.repos.values()) {
      for (const wt of repo.trees) {
        const at = fix(wt.root || repo.gitDir)
        const inside = (t, c) => { const old = s.cwd; s.cwd = root + at; const x = s.script(c).map(k => k.chunks.map(z => z.text).join('')).join(''); s.cwd = old; cwd = at; const y = real(c); same(`${t} в ${at}`, fix(x), fix(y.stdout + y.stderr)) }
        inside('ссылки', 'git show-ref')
        inside('HEAD', 'git rev-parse HEAD')
        if (wt.root) {
          inside('индекс', 'git ls-files --stage'); inside('статус', 'git status --porcelain'); inside('граф', 'git log --graph --oneline --all'); inside('reflog', 'git reflog')
          const names = [...s.state.fs.files.keys()].filter(f => f.startsWith(`${root}${at}/`) && !f.includes('/.git/') && !f.endsWith('/.git'))
          for (const f of names) same(`файл ${f}`, s.state.fs.read(f), existsSync(f) ? readFileSync(f, 'utf8') : '(нет файла)')
        }
      }
    }
    return out
  } finally { rmSync(root, { recursive: true, force: true }) }
}
