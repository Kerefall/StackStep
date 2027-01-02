// Контракт между интерфейсом и средами запуска. Менять только согласованно: на него опираются все раннеры.
import type { ComponentType } from 'react'
import type { CodeData } from '../api/types'

export type Task = Pick<CodeData, 'language' | 'starter' | 'solution' | 'check'>

/**
 * Каждая среда лежит в src/runners/<language>/index.ts и экспортирует `runner: Runner`.
 * Тяжёлые ассеты грузятся при первом load() или run(), а не при импорте модуля.
 */
export interface Runner {
  /** Загружает среду заранее. Повторный вызов после успеха завершается сразу. */
  load(opts?: RunOptions): Promise<void>
  /**
   * Выполняет код. Ошибки ученика (компиляция, исключение, таймаут) возвращаются в Report.
   * Отклоняется только с Cancelled (сработал signal) или RunnerUnavailable (среда не загрузилась,
   * задача настроена неверно). При отмене и таймауте воркер обязательно завершается.
   */
  run(request: RunRequest, opts?: RunOptions): Promise<Report>
}

export interface RunRequest {
  /** check: прогнать проверку задачи. run: просто выполнить код и показать вывод. */
  mode: 'check' | 'run'
  task: Task
  code: string
  /** Ввод программы для mode: 'run'. */
  stdin?: string
}

export interface RunOptions { signal?: AbortSignal; onStatus?: (s: RunStatus) => void }

export type RunStatus =
  /** Байты; total = 0, если размер неизвестен. */
  | { phase: 'download'; loaded: number; total: number }
  | { phase: 'prepare' }
  | { phase: 'compile' }
  /** index с 1. */
  | { phase: 'run'; index: number; count: number }

export interface Report {
  mode: 'check' | 'run'
  /** Задача решена. В режиме run всегда false. */
  passed: boolean
  /** Ошибка всего запуска. Ошибку отдельного теста stdout кладите в TestResult.problem. */
  problem?: Problem
  tests: TestResult[]
  /** Вывод программы без строк ##PASS и ##FAIL. */
  output: string
  table?: { actual: SqlTable | null; expected?: SqlTable }
  /** Время выполнения без загрузки и компиляции. */
  ms: number
}

export interface Problem {
  kind: 'compile' | 'runtime' | 'timeout' | 'output-limit' | 'no-result'
  /** Короткий заголовок по-русски. */
  title: string
  /** Подробности: сообщения компилятора, стек. Номера строк относятся к коду ученика. */
  text: string
  /** Строка в коде ученика, начиная с 1: подсвечивается в редакторе. */
  line?: number
}

export interface TestResult {
  name: string
  passed: boolean
  message?: string
  stdin?: string
  expected?: string
  actual?: string
  problem?: Problem
}

export type CellValue = number | string | null | Uint8Array
/** rows может быть урезан для показа, total: настоящее число строк. */
export interface SqlTable { columns: string[]; rows: CellValue[][]; total: number }

/**
 * Полная рабочая область вместо редактора кода. Для git её даёт src/runners/git/Workspace.tsx
 * (export default): терминал с историей команд плюс граф коммитов и состояние репозитория.
 * Кнопки «Проверить», «Сбросить», подсказки и решение рисует страница урока.
 */
export interface WorkspaceProps {
  task: Task
  /** Черновик ученика. Для git: введённые команды, по одной на строку. Меняется и снаружи (сброс). */
  code: string
  onChange: (code: string) => void
  /** Идёт проверка. */
  disabled: boolean
}
export type Workspace = ComponentType<WorkspaceProps>

/** Живой просмотр рядом с редактором. Для react: src/runners/react/Preview.tsx (export default). */
export interface PreviewProps {
  /** Текущий код. Компонент сам решает, с какой задержкой обновлять просмотр. */
  code: string
}
export type Preview = ComponentType<PreviewProps>

/** Общий тип результата одной программы, см. worker-host.ts и verdict.ts. */
export type Outcome = 'exit' | 'timeout' | 'output-limit' | 'stack-overflow'
export interface ProgramResult { outcome: Outcome; exitCode: number; stdout: string; stderr: string; ms: number }

/** Среда запуска не загрузилась или задача настроена неверно. Это не ошибка ученика. */
export class RunnerUnavailable extends Error {}

export class Cancelled extends Error {
  constructor() { super('cancelled') }
}
