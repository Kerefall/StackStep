import { useId, useState } from 'react'
import type { QuizData } from '../api/types'
import { gradeQuiz } from '../lib/quiz'
import { Markdown } from '../ui/Markdown'

interface Props { data: QuizData; completed: boolean; onPass: () => void; onAnswer?: (right: boolean) => void }

export function QuizStep({ data, completed, onPass, onAnswer }: Props) {
  const name = useId()
  const [chosen, setChosen] = useState<ReadonlySet<number>>(new Set())
  const [result, setResult] = useState<boolean | null>(null)
  const pick = (i: number, on: boolean) => {
    const next = new Set(data.multiple ? chosen : [])
    if (on) next.add(i)
    else next.delete(i)
    setChosen(next)
    setResult(null)
  }
  const check = () => {
    const ok = gradeQuiz(data, chosen)
    setResult(ok)
    onAnswer?.(ok)
    if (ok) onPass()
  }
  return (
    <form className="quiz" onSubmit={e => { e.preventDefault(); if (chosen.size) check() }}>
      <fieldset>
        <legend><Markdown text={data.question} /></legend>
        <p className="muted">{data.multiple ? 'Может быть несколько верных ответов.' : 'Один верный ответ.'}</p>
        {data.options.map((o, i) => {
          // При ошибке объясняются только выбранные варианты, чтобы не раскрывать ответ.
          const explain = result === true || (result === false && chosen.has(i) && !(data.multiple && o.correct))
          const tone = !explain ? undefined : o.correct ? 'right' : chosen.has(i) ? 'wrong' : undefined
          return (
            <div key={i} className="option" data-tone={tone}>
              <label>
                <input type={data.multiple ? 'checkbox' : 'radio'} name={name} checked={chosen.has(i)} onChange={e => { pick(i, e.target.checked) }} />
                <span><Markdown text={o.text} compact /></span>
              </label>
              {explain && o.explanation && <div className="explanation"><strong>{o.correct ? 'Верно.' : 'Неверно.'}</strong> <Markdown text={o.explanation} compact /></div>}
            </div>
          )
        })}
      </fieldset>
      <div className="quiz-actions">
        {result !== true && <button className="button" disabled={!chosen.size || result === false}>Ответить</button>}
        <p role="status">{result === true ? 'Верно.' : result === false ? (data.multiple ? 'Пока неточно. Измените выбор и ответьте ещё раз.' : 'Неверно. Выберите другой вариант.') : completed ? 'Вы уже ответили верно.' : ''}</p>
      </div>
    </form>
  )
}
