// Разговоры с помощником по шагам. Живут в памяти до перезагрузки страницы.
import { useSyncExternalStore } from 'react'
import { api } from '../api'
import { errorMessage } from '../api/client'
import type { AskBody, AskMode, AskTurn } from '../api/types'

export interface Ask {
  mode: AskMode
  /** Пусто у быстрых действий. */
  question: string
  /** Как реплика выглядит в разговоре и в истории. */
  label: string
}

export interface Chat {
  turns: AskTurn[]
  draft: string
  pending?: { ask: Ask; error?: string }
}

const EMPTY: Chat = { turns: [], draft: '' }
const chats = new Map<string, Chat>()
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn) } }
const get = (key: string) => chats.get(key) ?? EMPTY
function update(key: string, patch: Partial<Chat>) {
  chats.set(key, { ...get(key), ...patch })
  listeners.forEach(fn => { fn() })
}

export const useChat = (key: string) => useSyncExternalStore(subscribe, () => get(key))
export const setDraft = (key: string, draft: string) => { update(key, { draft }) }

/** Один запрос за раз. Ответ отменённого запроса отбрасывается. */
let running: { key: string; controller: AbortController } | null = null

export function send(key: string, ask: Ask, build: (history: AskTurn[]) => AskBody) {
  if (running?.key === key) return
  stop()
  const own = running = { key, controller: new AbortController() }
  const { turns, draft } = get(key)
  update(key, { pending: { ask }, draft: draft.trim() === ask.question ? '' : draft })
  api.ask(build(turns), own.controller.signal).then(answer => {
    if (running !== own) return
    running = null
    update(key, { pending: undefined, turns: [...get(key).turns, { role: 'user', text: ask.label }, { role: 'assistant', text: answer }] })
  }, (e: unknown) => {
    if (running !== own) return
    running = null
    update(key, { pending: { ask, error: errorMessage(e) }, draft: get(key).draft || ask.question })
  })
}

export function stop() {
  if (!running) return
  const { key, controller } = running
  running = null
  controller.abort()
  const { pending, draft } = get(key)
  update(key, { pending: undefined, draft: draft || (pending?.ask.question ?? '') })
}

export function stopOthers(key: string) { if (running && running.key !== key) stop() }
