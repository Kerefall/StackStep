import { useEffect, useRef, type KeyboardEvent } from 'react'
import type { AskMode, Step } from '../api/types'
import type { Report } from '../runners/types'
import { Dialog } from '../ui/common'
import { Markdown } from '../ui/Markdown'
import { askRequest } from './askRequest'
import { send, setDraft, stop, stopOthers, useChat, type Ask } from './chats'

/** То, с чем открыли панель: шаг и снимок задачи на этот момент. */
export interface Help {
  course: string
  lesson: string
  step: string
  type: Step['type']
  code?: string
  report?: Report
  /** Сразу спросить о непройденной проверке. */
  explainError?: boolean
}

const quick = (mode: AskMode, label: string): Ask => ({ mode, label, question: '' })
const WHY = quick('error', 'Почему не проходит?')
const actions = (help: Help): Ask[] => help.type === 'theory' ? [quick('explain', 'Объяснить проще')]
  : help.type === 'quiz' ? [quick('explain', 'Объяснить тему')]
    : [quick('hint', 'Подсказать следующий шаг'), quick('explain', 'Объяснить тему'), ...(help.report ? [WHY] : [])]

/** Уже отправленные автоматические вопросы. */
const asked = new WeakSet<Help>()

interface Props { chatKey: string; help: Help | null; provider: string; onClose: () => void }

export default function Assistant({ chatKey, help, provider, onClose }: Props) {
  useEffect(() => { stopOthers(chatKey) }, [chatKey])
  return (
    <Dialog open={!!help} onClose={onClose} title="Помощник" className="drawer assistant">
      {help && <Conversation chatKey={chatKey} help={help} provider={provider} />}
    </Dialog>
  )
}

function Conversation({ chatKey, help, provider }: { chatKey: string; help: Help; provider: string }) {
  const { turns, draft, pending } = useChat(chatKey)
  const waiting = !!pending && !pending.error
  const log = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const ask = (a: Ask) => {
    if (waiting) return
    send(chatKey, a, history => askRequest({ ...help, mode: a.mode, question: a.question, history }))
  }
  const submit = () => {
    const question = draft.trim()
    if (question) ask({ mode: 'ask', question, label: question })
  }
  useEffect(() => {
    if (!help.explainError || asked.has(help)) return
    asked.add(help)
    ask(WHY)
  })
  // Последний вопрос в начале окна: длинный ответ читается с первой строки.
  useEffect(() => {
    const box = log.current
    const last = box && [...box.querySelectorAll<HTMLElement>('[data-role="user"]')].pop()
    if (box && last) box.scrollTop = last.offsetTop
  }, [turns.length, pending])
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing || matchMedia('(pointer: coarse)').matches) return
    e.preventDefault()
    submit()
  }
  const all = pending ? [...turns, { role: 'user' as const, text: pending.ask.label }] : turns
  return (
    <>
      <div ref={log} className="assistant-log" role="log" aria-live="polite" aria-label="Разговор с помощником" tabIndex={0}>
        {!all.length && <p className="muted">Выберите действие или задайте вопрос по этому шагу.</p>}
        {all.map((t, i) => (
          <div key={i} className="turn" data-role={t.role}>
            <p className="turn-who">{t.role === 'user' ? 'Вы' : 'Помощник'}</p>
            {t.role === 'user' ? <p className="turn-text">{t.text}</p> : <Markdown text={t.text} plainLinks />}
          </div>
        ))}
        {waiting && <p className="muted">Помощник думает…</p>}
        {pending?.error && (
          <div className="notice error">
            <span>{pending.error}</span>
            <button type="button" className="link-button" onClick={() => { ask(pending.ask); button.current?.focus() }}>Повторить</button>
          </div>
        )}
      </div>
      <div className="actions">
        {actions(help).map(a => (
          <button key={a.label} type="button" className="button small quiet" aria-disabled={waiting} onClick={() => { ask(a) }}>{a.label}</button>
        ))}
      </div>
      <form onSubmit={e => { e.preventDefault(); if (waiting) stop(); else submit() }}>
        <textarea rows={2} maxLength={1000} value={draft} aria-label="Ваш вопрос" placeholder="Ваш вопрос"
          onChange={e => { setDraft(chatKey, e.target.value) }} onKeyDown={onKeyDown} />
        <button ref={button} className="button" aria-disabled={!waiting && !draft.trim()}>{waiting ? 'Остановить' : 'Спросить'}</button>
      </form>
      <p className="assistant-note">Отвечает ИИ ({provider}), он может ошибаться. Ему отправляются ваш вопрос, код и текст урока. Не пишите личные данные.</p>
    </>
  )
}
