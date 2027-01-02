import type { Check, CodeData, Language, Step, StepType } from '../api/types'
import { SLUG } from './shared'

export const checkKinds = (l: Language): Check['kind'][] =>
  l === 'sql' ? ['sql'] : l === 'git' ? ['git'] : l === 'react' ? ['harness'] : ['stdout', 'harness']

export function newCheck(kind: Check['kind']): Check {
  switch (kind) {
    case 'stdout': return { kind, tests: [{ name: 'Тест 1', stdin: '', expected: '' }] }
    case 'harness': return { kind, code: '' }
    case 'sql': return { kind, setup: '', ordered: false }
    case 'git': return { kind, setup: '', verify: [] }
  }
}

export function newStep(type: StepType, language: Language, taken: string[]): Step {
  let n = taken.length + 1
  while (taken.includes(`step-${n}`)) n++
  const head = { key: `step-${n}`, title: '' }
  switch (type) {
    case 'theory': return { ...head, type, data: { markdown: '' } }
    case 'quiz': return { ...head, type, data: { question: '', multiple: false, options: [{ text: '', correct: true, explanation: '' }, { text: '', correct: false, explanation: '' }] } }
    case 'code': return { ...head, type, data: { statement: '', language, starter: '', solution: '', hints: [], check: newCheck(checkKinds(language)[0]!) } }
  }
}

function codeProblems(d: CodeData): string[] {
  const out: string[] = []
  if (!d.statement.trim()) out.push('нет условия')
  if (!d.solution.trim()) out.push('нет решения')
  else if (d.solution.trim() === d.starter.trim()) out.push('исходный код совпадает с решением')
  if (d.hints.some(h => !h.trim())) out.push('есть пустая подсказка')
  const c = d.check
  if (c.kind === 'stdout' && !c.tests.length) out.push('нет тестов')
  if (c.kind === 'stdout' && c.tests.some(t => !t.name.trim())) out.push('у теста нет названия')
  if (c.kind === 'harness' && !c.code.trim()) out.push('нет кода проверки')
  if (c.kind === 'sql' && !c.setup.trim()) out.push('нет SQL для подготовки базы')
  if (c.kind === 'git' && !c.verify.length) out.push('нет условий проверки')
  return out
}

/** Правила те же, что в tools/validate-content.mjs. */
export function stepProblems(s: Step, all: Step[]): string[] {
  const out: string[] = []
  if (!SLUG.test(s.key)) out.push('ключ: латиница, цифры и дефис')
  if (all.filter(x => x.key === s.key).length > 1) out.push('ключ повторяется')
  if (!s.title.trim()) out.push('нет заголовка')
  if (s.type === 'theory' && !s.data.markdown.trim()) out.push('пустой текст')
  if (s.type === 'quiz') {
    const { question, options, multiple } = s.data
    const right = options.filter(o => o.correct).length
    if (!question.trim()) out.push('нет вопроса')
    if (options.length < 2) out.push('нужно хотя бы два варианта')
    if (!right) out.push('не отмечен верный вариант')
    if (!multiple && right > 1) out.push('верный вариант должен быть один')
    if (options.some(o => !o.text.trim() || !o.explanation.trim())) out.push('у каждого варианта нужны текст и пояснение')
  }
  if (s.type === 'code') out.push(...codeProblems(s.data))
  return out
}
