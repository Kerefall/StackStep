import { useEffect, useState } from 'react'
import { api } from '../api'
import type { LessonPayload } from '../api/types'
import { runLimited } from '../lib/pool'

/** Загружает только названные уроки, не больше четырёх сразу. Повтор догружает не загрузившиеся. */
export function useLessons(course: string, slugs: string[]) {
  const [lessons, setLessons] = useState<ReadonlyMap<string, LessonPayload>>(new Map())
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const wanted = [...new Set(slugs)].sort().join(' ')
  const ready = !wanted || wanted.split(' ').every(s => lessons.has(s))
  useEffect(() => {
    let gone = false
    const left = wanted.split(' ').filter(s => s && !lessons.has(s))
    if (!left.length) return
    void runLimited(left, 4, async slug => {
      try {
        const data = await api.lesson(course, slug)
        if (!gone) setLessons(old => new Map(old).set(slug, data))
      } catch {
        if (!gone) setFailed(true)
      }
    }, () => gone)
    return () => { gone = true }
    // lessons не в зависимостях: иначе каждый ответ начинал бы загрузку заново.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, wanted, attempt])
  return { lessons, ready, failed: failed && !ready, retry: () => { setFailed(false); setAttempt(n => n + 1) } }
}
