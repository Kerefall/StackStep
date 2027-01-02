import type { Language } from '../api/types'
import { LANGUAGE_NAMES } from '../lib/text'
import type { CellValue, Problem, Report, RunStatus, SqlTable, TestResult } from '../runners/types'
import { firstDifference } from '../runners/verdict'

const SHOWN = 20_000
const cut = (s: string) => s.length > SHOWN ? `${s.slice(0, SHOWN)}\n… показаны первые ${SHOWN.toLocaleString('ru')} символов` : s
const mb = (n: number) => (n / 1e6).toLocaleString('ru', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const TOOLS: Record<Language, string> = { go: 'компилятор Go', python: 'Python', csharp: 'компилятор C#', react: 'React', js: 'среду', sql: 'SQLite', git: 'Git' }

export function StatusLine({ status, language }: { status?: RunStatus; language: Language }) {
  if (status?.phase === 'download') {
    const { loaded, total } = status
    return (
      <div className="run-status">
        <label>Загружаем {TOOLS[language]}: {mb(loaded)}{total ? ` из ${mb(total)}` : ''} МБ. Это нужно один раз.
          <progress value={total ? loaded : undefined} max={total || undefined} />
        </label>
      </div>
    )
  }
  const text = !status ? 'Готовим запуск…' : status.phase === 'prepare' ? `Запускаем ${LANGUAGE_NAMES[language]}…`
    : status.phase === 'compile' ? 'Компилируем…' : status.count > 1 ? `Выполняем тест ${status.index} из ${status.count}…` : 'Выполняем…'
  return <p className="run-status" role="status">{text}</p>
}

function ProblemView({ problem }: { problem: Problem }) {
  return (
    <div className="problem">
      <p><strong>{problem.title}</strong>{problem.line ? `, строка ${problem.line}` : ''}</p>
      {problem.text && <pre tabIndex={0}>{cut(problem.text)}</pre>}
    </div>
  )
}

const Output = ({ label, text }: { label: string; text: string }) => (
  <div className="io"><span>{label}</span><pre tabIndex={0}>{text ? cut(text) : <em>пусто</em>}</pre></div>
)

function TestView({ test, open }: { test: TestResult; open: boolean }) {
  const body = test.expected !== undefined || test.message || test.problem
  const title = <><span className="mark">{test.passed ? 'Пройден' : 'Не пройден'}</span> {test.name}</>
  if (!body) return <li data-passed={test.passed}><p className="test-title">{title}</p></li>
  const line = !test.passed && !test.problem && test.expected !== undefined ? firstDifference(test.actual ?? '', test.expected) : null
  return (
    <li data-passed={test.passed}>
      <details open={open}>
        <summary className="test-title">{title}</summary>
        {test.message && <p className="test-message">{test.message}</p>}
        {test.problem && <ProblemView problem={test.problem} />}
        {line !== null && <p>Первое отличие в строке {line}.</p>}
        {test.stdin && <Output label="Ввод" text={test.stdin} />}
        {test.expected !== undefined && <div className="compare"><Output label="Ожидалось" text={test.expected} /><Output label="Получено" text={test.actual ?? ''} /></div>}
      </details>
    </li>
  )
}

const cell = (v: CellValue) => v === null ? <em>NULL</em> : v instanceof Uint8Array ? `x'${[...v].map(b => b.toString(16).padStart(2, '0')).join('')}'` : String(v)

function TableView({ table, label }: { table: SqlTable | null; label: string }) {
  if (!table) return <div className="sql-table"><p>{label}: таблицы нет</p></div>
  const { columns, rows, total } = table
  return (
    <div className="sql-table">
      <p>{label} <span className="muted">(строк: {total}{rows.length < total ? `, показаны первые ${rows.length}` : ''})</span></p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={label}>
        <table>
          <thead><tr>{columns.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j} data-number={typeof v === 'number' || undefined}>{cell(v)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

function verdict(r: Report): string {
  if (r.mode === 'run') return r.problem ? 'Программа остановлена' : 'Программа выполнена'
  if (r.passed) return 'Верно, задача решена'
  if (r.problem && !r.tests.length) return 'Пока не получилось'
  const ok = r.tests.filter(t => t.passed).length
  return r.tests.length ? `Пока не всё: пройдено тестов ${ok} из ${r.tests.length}` : 'Результат отличается от ожидаемого'
}

export function ReportView({ report }: { report: Report }) {
  const firstFailed = report.tests.findIndex(t => !t.passed)
  const { table } = report
  return (
    <div className="report" data-passed={report.passed || undefined} data-mode={report.mode}>
      <p className="verdict">{verdict(report)}</p>
      {report.problem && <ProblemView problem={report.problem} />}
      {report.tests.length > 0 && <ol className="tests">{report.tests.map((t, i) => <TestView key={i} test={t} open={i === firstFailed} />)}</ol>}
      {table && (report.mode === 'check' && table.expected && !report.passed
        ? <div className="compare"><TableView table={table.expected} label="Ожидалось" /><TableView table={table.actual} label="Получено" /></div>
        : table.actual && <TableView table={table.actual} label="Результат запроса" />)}
      {(report.output.trim() || (report.mode === 'run' && !table && !report.problem)) && <Output label="Вывод программы" text={report.output} />}
    </div>
  )
}
