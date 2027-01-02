import type { Language } from '../api/types'
import type { Preview, Runner, Workspace } from './types'

/** По одному ленивому импорту на язык. */
const runners: Record<Language, () => Promise<{ runner: Runner }>> = {
  go: () => import('./go'),
  js: () => import('./js'),
  sql: () => import('./sql'),
  git: () => import('./git'),
  python: () => import('./python'),
  react: () => import('./react'),
  csharp: () => import('./csharp'),
}

export const loadRunner = async (language: Language): Promise<Runner> => (await runners[language]()).runner

/** Рабочая область вместо редактора кода. */
export const workspaces: Partial<Record<Language, () => Promise<{ default: Workspace }>>> = {
  git: () => import('./git/Workspace'),
}

/** Живой просмотр рядом с редактором. */
export const previews: Partial<Record<Language, () => Promise<{ default: Preview }>>> = {
  react: () => import('./react/Preview'),
}
