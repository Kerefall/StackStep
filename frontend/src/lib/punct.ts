// «Умная пунктуация» iOS подменяет набранные знаки и ломает код. « » и тире, набранное само по себе, не трогаем.

/** Чем заменить набранный символ, который встал вместо removed; null, если менять нечего. */
export function straighten(removed: string, inserted: string): string | null {
  if (inserted === '“' || inserted === '”' || inserted === '„') return '"'
  if (inserted === '‘' || inserted === '’') return "'"
  return (inserted === '—' || inserted === '–') && removed === '-' ? '--' : null
}

/** То же для обычного поля ввода, где известны только значения до и после. */
export function straightenValue(prev: string, next: string): { value: string; caret: number } | null {
  let from = 0
  while (from < prev.length && prev[from] === next[from]) from++
  let tail = 0
  while (tail < prev.length - from && tail < next.length - from && prev[prev.length - 1 - tail] === next[next.length - 1 - tail]) tail++
  const fixed = straighten(prev.slice(from, prev.length - tail), next.slice(from, next.length - tail))
  return fixed === null ? null : { value: next.slice(0, from) + fixed + next.slice(next.length - tail), caret: from + fixed.length }
}
