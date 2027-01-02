const rules = new Intl.PluralRules('ru')

/** plural(3, 'урок', 'урока', 'уроков') → «3 урока» */
export function plural(n: number, one: string, few: string, many: string): string {
  const form = rules.select(n)
  return `${n.toLocaleString('ru')} ${form === 'one' ? one : form === 'few' ? few : many}`
}

export const LANGUAGE_NAMES = { go: 'Go', js: 'JavaScript', sql: 'SQL', git: 'Git', python: 'Python', react: 'React', csharp: 'C#' } as const

export const STEP_NAMES = { theory: 'Теория', quiz: 'Вопрос', code: 'Задача' } as const

export const date = (iso: string) => new Date(iso).toLocaleDateString('ru', { day: 'numeric', month: 'long', year: 'numeric' })
export const dateTime = (iso: string) => new Date(iso).toLocaleString('ru', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
