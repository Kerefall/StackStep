export type Language = 'go' | 'js' | 'sql' | 'git' | 'python' | 'react' | 'csharp'
export type StepType = 'theory' | 'quiz' | 'code'

export interface User { id: string | number; email: string; name: string; role: 'student' | 'admin' }

export interface CourseSummary {
  slug: string; title: string; description: string; language: Language; level: string
  lessonCount: number; stepCount: number
}
export interface StepRef { key: string; type: StepType; title: string }
export interface LessonOutline { slug: string; title: string; summary: string; minutes: number; steps: StepRef[] }
export interface ModuleOutline { slug: string; title: string; lessons: LessonOutline[] }
export interface CourseDetail extends CourseSummary { modules: ModuleOutline[] }

export interface TheoryData { markdown: string }
export interface QuizOption { text: string; correct: boolean; explanation: string }
export interface QuizData { question: string; multiple: boolean; options: QuizOption[] }
export interface StdoutTest { name: string; stdin?: string; expected: string }
export type Check =
  | { kind: 'stdout'; tests: StdoutTest[] }
  | { kind: 'harness'; code: string }
  | { kind: 'sql'; setup: string; ordered?: boolean; verify?: string }
  | { kind: 'git'; setup: string; verify: unknown[] }
export interface CodeData {
  statement: string; language: Language; starter: string; solution: string; hints: string[]; check: Check
}
export type Step =
  | (StepRef & { type: 'theory'; data: TheoryData })
  | (StepRef & { type: 'quiz'; data: QuizData })
  | (StepRef & { type: 'code'; data: CodeData })

export interface LinkRef { slug: string; title: string }
export interface LessonPayload {
  course: { slug: string; title: string; language: Language }
  module: LinkRef
  lesson: { slug: string; title: string; summary: string; minutes: number; steps: Step[] }
  prev: LinkRef | null
  next: LinkRef | null
}

export interface ProgressItem {
  course: string; lesson: string; step: string
  completed: boolean; code: string | null; updatedAt: string
}

export type Id = string | number
export interface AdminStats {
  users: number; activeUsers7d: number; completedSteps: number
  courses: { slug: string; title: string; learners: number; completedSteps: number }[]
}
export interface AdminUser {
  id: Id; email: string; name: string; role: 'student' | 'admin'; createdAt: string; completedSteps: number
}
export interface AdminCourse {
  id: Id; slug: string; title: string; description: string; language: Language; level: string
  published: boolean; edited: boolean; lessonCount: number; stepCount: number
}
export interface AdminLessonRow { id: Id; slug: string; title: string; summary: string; minutes: number; stepCount: number }
export interface AdminModule { id: Id; slug: string; title: string; lessons: AdminLessonRow[] }
export interface AdminCourseDetail extends AdminCourse { modules: AdminModule[] }
export interface AdminLesson {
  id: Id; moduleId: Id; courseId: Id; slug: string; title: string; summary: string; minutes: number
  language: Language; steps: Step[]
}

export interface AssistantInfo { enabled: boolean; provider: string }
export type AskMode = 'hint' | 'error' | 'explain' | 'ask'
export interface AskTurn { role: 'user' | 'assistant'; text: string }
export interface AskBody {
  course: string
  lesson: string
  step: string
  mode: AskMode
  question: string
  code?: string
  result?: string
  history: AskTurn[]
}
