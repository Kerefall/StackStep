import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import type { CourseDetail, Step } from '../api/types'
import { lessonTitle, PracticeGate } from '../lesson/PracticeGate'
import { QuizStep } from '../lesson/QuizStep'
import { useLessons } from '../lesson/useLessons'
import { lasting, pickReview, readMissed, refKey, remember, reviewPool, verdicts, type Ref } from '../lib/practice'
import { useProgress } from '../state/progress'
import { Loading } from '../ui/common'
import '../styles/practice.css'

export default function ReviewPage() {
  return <PracticeGate>{(course, owner) => <Rounds course={course} owner={owner} />}</PracticeGate>
}

function Rounds({ course, owner }: { course: CourseDetail; owner: string }) {
  const { items } = useProgress()
  const pick = () => pickReview(reviewPool(items, course), readMissed(lasting, owner, course.slug))
  const [round, setRound] = useState(() => ({ n: 0, refs: pick() }))
  return (
    <div className="lesson practice" data-lang={course.language}>
      <title>{`Повторение — ${course.title} — StackStep`}</title>
      <p className="lang-name"><Link to={`/courses/${course.slug}`}>{course.title}</Link></p>
      <h1>Повторение</h1>
      {round.refs.length
        ? <Round key={round.n} course={course} owner={owner} refs={round.refs} again={() => { setRound({ n: round.n + 1, refs: pick() }) }} />
        : <><p>Повторять пока нечего: вопросы появятся, когда вы пройдёте урок с проверкой знаний.</p><p><Link className="button" to={`/courses/${course.slug}`}>К курсу</Link></p></>}
    </div>
  )
}

function Round({ course, owner, refs, again }: { course: CourseDetail; owner: string; refs: Ref[]; again: () => void }) {
  const { lessons, ready, failed, retry } = useLessons(course.slug, refs.map(r => r.lesson))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<ReadonlyMap<string, boolean>>(new Map())
  const heading = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  // После перехода фокус на заголовке: с клавиатуры и экранного диктора вопрос не теряется.
  useEffect(() => { if (moved.current) heading.current?.focus() }, [index])

  if (failed) return <p className="notice error" role="alert">Не все вопросы загрузились. <button type="button" className="link-button" onClick={retry}>Повторить</button></p>
  if (!ready) return <Loading what="Собираем вопросы…" />
  const questions = refs.flatMap(ref => {
    const step: Step | undefined = lessons.get(ref.lesson)?.lesson.steps.find(s => s.key === ref.step)
    return step?.type === 'quiz' ? [{ ref, step }] : []
  })
  const go = (i: number) => { moved.current = true; setIndex(i) }
  const q = questions[index]

  if (!q) {
    const { repeat } = verdicts([...answers].map(([key, right]) => ({ lesson: key.split('/')[0]!, right })))
    return (
      <section>
        <h2 ref={heading} tabIndex={-1}>{repeat.length ? 'Стоит повторить' : answers.size ? 'Повторять нечего' : 'Вопросы пропущены'}</h2>
        <div role="status">{!repeat.length && <p>{answers.size ? 'На все вопросы, на которые вы ответили, ответ был верным с первого раза.' : 'Вы не ответили ни на один вопрос.'}</p>}</div>
        {repeat.length > 0 && (
          <ul className="practice-lessons">
            {repeat.map(slug => <li key={slug}><Link to={`/courses/${course.slug}/${slug}`}>{lessonTitle(course, slug)}</Link></li>)}
          </ul>
        )}
        <p className="actions">
          <button type="button" className="button" onClick={again}>Ещё раунд</button>
          <Link className="button quiet" to={`/courses/${course.slug}`}>К курсу</Link>
        </p>
      </section>
    )
  }

  const key = refKey(q.ref)
  const answered = answers.has(key)
  // Считается только первый ответ на вопрос.
  const answer = (right: boolean) => {
    if (answered) return
    setAnswers(new Map(answers).set(key, right))
    remember(lasting, owner, course.slug, q.ref, right)
  }
  return (
    <section>
      <h2 ref={heading} tabIndex={-1} className="step-title">Вопрос {index + 1} из {questions.length}</h2>
      <p className="muted">{lessonTitle(course, q.ref.lesson)}</p>
      <QuizStep key={key} data={q.step.data} completed={false} onPass={() => undefined} onAnswer={answer} />
      <footer className="step-footer">
        <Link className="button quiet" to={`/courses/${course.slug}`}>Закончить</Link>
        <button type="button" className={answered ? 'button' : 'button quiet'} onClick={() => { go(index + 1) }}>
          {!answered ? 'Пропустить' : index + 1 < questions.length ? 'Дальше' : 'К итогам'}
        </button>
      </footer>
    </section>
  )
}
