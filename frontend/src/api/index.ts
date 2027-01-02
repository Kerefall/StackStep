import { http } from './client'
import type {
  AdminCourse, AdminCourseDetail, AdminLesson, AdminLessonRow, AdminModule, AdminStats, AdminUser, AskBody, AssistantInfo, CourseDetail, CourseSummary,
  Id, LessonPayload, ProgressItem, Step, User,
} from './types'

const enc = encodeURIComponent

export const api = {
  me: () => http.get<{ user: User | null }>('/me').then(r => r.user),
  login: (b: { email: string; password: string }) => http.post<{ user: User }>('/auth/login', b).then(r => r.user),
  register: (b: { email: string; name: string; password: string }) => http.post<{ user: User }>('/auth/register', b).then(r => r.user),
  logout: () => http.post<undefined>('/auth/logout'),
  reset: (b: { token: string; password: string }) => http.post<undefined>('/auth/reset', b),
  deleteAccount: (password: string) => http.delete('/me', { password }),
  exportData: () => http.get<unknown>('/me/export'),
  courses: () => http.get<{ courses: CourseSummary[] }>('/courses').then(r => r.courses),
  course: (slug: string) => http.get<{ course: CourseDetail }>(`/courses/${enc(slug)}`).then(r => r.course),
  lesson: (course: string, lesson: string) => http.get<LessonPayload>(`/courses/${enc(course)}/lessons/${enc(lesson)}`),
  assistantInfo: () => http.get<AssistantInfo>('/assistant'),
  ask: (body: AskBody, signal: AbortSignal) => http.post<{ answer: string }>('/assistant', body, { signal, retry: false, quiet: true }).then(r => r.answer),
  progress: {
    list: () => http.get<{ items: ProgressItem[] }>('/progress').then(r => r.items),
    put: (i: Pick<ProgressItem, 'course' | 'lesson' | 'step'>, patch: { completed?: true; code?: string }, keepalive = false) =>
      http.put<{ item: ProgressItem }>(`/progress/${enc(i.course)}/${enc(i.lesson)}/${enc(i.step)}`, patch, { keepalive }).then(r => r.item),
    merge: (items: ProgressItem[]) => http.post<{ items: ProgressItem[] }>('/progress/merge', { items }, { retry: true }).then(r => r.items),
  },
}

export type CourseInput = Pick<AdminCourse, 'slug' | 'title' | 'description' | 'language' | 'level'>
export type LessonInput = Pick<AdminLessonRow, 'slug' | 'title' | 'summary' | 'minutes'>

export const adminApi = {
  stats: () => http.get<AdminStats>('/admin/stats'),
  users: (q: string, limit: number, offset: number) =>
    http.get<{ users: AdminUser[]; total: number }>(`/admin/users?q=${enc(q)}&limit=${limit}&offset=${offset}`),
  resetLink: (id: Id) => http.post<{ path: string; expiresAt: string }>(`/admin/users/${id}/reset-link`),
  courses: () => http.get<{ courses: AdminCourse[] }>('/admin/courses').then(r => r.courses),
  course: (id: Id) => http.get<{ course: AdminCourseDetail }>(`/admin/courses/${id}`).then(r => r.course),
  createCourse: (b: CourseInput) => http.post<{ course: AdminCourse }>('/admin/courses', b).then(r => r.course),
  updateCourse: (id: Id, b: Partial<CourseInput> & { published?: boolean }) => http.patch<{ course: AdminCourse }>(`/admin/courses/${id}`, b),
  deleteCourse: (id: Id) => http.delete(`/admin/courses/${id}`),
  orderCourses: (ids: Id[]) => http.put<undefined>('/admin/courses/order', { ids }),
  createModule: (course: Id, b: { slug: string; title: string }) => http.post<{ module: AdminModule }>(`/admin/courses/${course}/modules`, b),
  updateModule: (id: Id, b: { slug?: string; title?: string }) => http.patch<{ module: AdminModule }>(`/admin/modules/${id}`, b),
  deleteModule: (id: Id) => http.delete(`/admin/modules/${id}`),
  orderModules: (course: Id, ids: Id[]) => http.put<undefined>(`/admin/courses/${course}/modules/order`, { ids }),
  createLesson: (module: Id, b: LessonInput) => http.post<{ lesson: AdminLessonRow }>(`/admin/modules/${module}/lessons`, b).then(r => r.lesson),
  orderLessons: (module: Id, ids: Id[]) => http.put<undefined>(`/admin/modules/${module}/lessons/order`, { ids }),
  lesson: (id: Id) => http.get<{ lesson: AdminLesson }>(`/admin/lessons/${id}`).then(r => r.lesson),
  updateLesson: (id: Id, b: Partial<LessonInput> & { moduleId?: Id }) => http.patch<{ lesson: AdminLesson }>(`/admin/lessons/${id}`, b),
  deleteLesson: (id: Id) => http.delete(`/admin/lessons/${id}`),
  saveSteps: (id: Id, steps: Step[]) => http.put<{ lesson: AdminLesson }>(`/admin/lessons/${id}/steps`, { steps }).then(r => r.lesson),
}
