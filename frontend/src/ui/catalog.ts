import type { Language } from '../api/types'

/** Узнаваемый фрагмент каждого языка для списка курсов. */
export const SNIPPETS: Record<Language, { code: string; lang: string }> = {
  go: { lang: 'go', code: 'for msg := range inbox {\n\tgo handle(msg)\n}' },
  js: { lang: 'javascript', code: "const res = await fetch('/api/me')\nconst { user } = await res.json()" },
  sql: { lang: 'sql', code: 'SELECT city, COUNT(*) AS orders\nFROM orders\nGROUP BY city;' },
  git: { lang: 'bash', code: 'git switch -c feature\ngit add .\ngit commit -m "Новая форма"' },
  python: { lang: 'python', code: 'words = text.lower().split()\ntop = Counter(words).most_common(3)' },
  react: { lang: 'javascript', code: 'const [count, setCount] = useState(0)\n\n<button onClick={() => setCount(count + 1)}>' },
  csharp: { lang: 'csharp', code: 'var adults = users\n    .Where(u => u.Age >= 18)\n    .OrderBy(u => u.Name);' },
}
