import type { ReactNode } from 'react'
import { useParams } from 'react-router'
import { api } from '../api'
import type { CourseDetail } from '../api/types'
import { useResource } from '../lib/resource'
import { useProgress } from '../state/progress'
import { useSession } from '../state/session'
import { LoadError, Loading } from '../ui/common'

/** Ждёт курс, прогресс и того, чей он. При смене пользователя всё начинается заново. */
export function PracticeGate({ children }: { children: (course: CourseDetail, owner: string) => ReactNode }) {
  const slug = useParams().course!
  const { data: course, error, reload } = useResource(`course:${slug}`, () => api.course(slug))
  const { ready } = useProgress()
  const { user } = useSession()
  if (!course || !ready || user === undefined) return error ? <LoadError error={error} retry={reload} notFound="Такого курса нет" /> : <Loading />
  const owner = user ? String(user.id) : 'guest'
  return <div key={`${owner}/${slug}`}>{children(course, owner)}</div>
}

export const lessonTitle = (c: CourseDetail, slug: string) => c.modules.flatMap(m => m.lessons).find(l => l.slug === slug)?.title ?? slug
