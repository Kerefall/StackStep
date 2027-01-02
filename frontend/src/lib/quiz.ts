import type { QuizData } from '../api/types'

export function gradeQuiz(data: QuizData, chosen: ReadonlySet<number>): boolean {
  return data.options.every((o, i) => o.correct === chosen.has(i))
}
