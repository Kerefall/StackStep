import { describe, expect, it } from 'vitest'
import { Session } from '../src/runners/git/sim'

const text = (s: Session, script: string) => s.script(script).map(r => r.chunks.map(c => c.text).join('')).join('')

describe('git simulator shell', () => {
  it('prints an error instead of throwing on mkdir under a file and a broken pattern', () => {
    const s = new Session()
    s.script('echo a > file')
    expect(text(s, 'mkdir -p file/x')).toBe('mkdir: file/x: Not a directory\n')
    const [grep] = s.script('grep -E "(" file')
    expect([grep!.code, grep!.chunks[0]!.text]).toEqual([2, 'grep: Unmatched ( or \\(\n'])
  })

  it('does not request an editor for nano without a file', () => {
    const [r] = new Session().script('nano')
    expect(r!.editor).toBeUndefined()
    expect(r!.code).toBe(1)
  })

  it('opens the editor for commit at the end of a chain', () => {
    const s = new Session()
    s.script('git init\necho a > a')
    const [r] = s.script('git add . && git commit')
    expect(r!.editor).toMatchObject({ kind: 'message', command: 'git add . && git commit' })
    expect(text(s, "git add . && git commit <<'EOF'\nfirst\nEOF")).toContain('first')
  })
})
