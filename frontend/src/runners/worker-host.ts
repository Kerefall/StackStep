import { Cancelled, RunnerUnavailable, type Outcome, type ProgramResult } from './types'

/** Сообщения воркера, который выполняет программу. */
export type ProgramMessage =
  | { type: 'start' }
  | { type: 'out'; fd: 1 | 2; text: string }
  | { type: 'done'; exitCode: number; outcome?: Outcome }
  | { type: 'unavailable'; message: string }

export const RUN_TIMEOUT = 10_000
const BOOT_TIMEOUT = 20_000
export const OUTPUT_LIMIT = 512 * 1024

interface HostOptions {
  start?: (w: Worker) => void
  signal?: AbortSignal
  timeout?: number
  /** Ошибка разбора скрипта: воркер упал, не начав работу. */
  onScriptError?: (e: ErrorEvent) => string
}

/** Запускает одну программу в отдельном воркере и всегда его завершает. */
export function hostProgram(worker: Worker, opts: HostOptions): Promise<ProgramResult> {
  return new Promise((resolve, reject) => {
    let stdout = '', stderr = '', size = 0
    let startedAt = performance.now()
    let timer = setTimeout(() => fail(new RunnerUnavailable('Среда запуска не ответила.')), BOOT_TIMEOUT)

    const cleanup = () => {
      clearTimeout(timer)
      opts.signal?.removeEventListener('abort', onAbort)
      worker.terminate()
    }
    const finish = (outcome: Outcome, exitCode: number) => {
      cleanup()
      resolve({ outcome, exitCode, stdout, stderr, ms: performance.now() - startedAt })
    }
    const fail = (e: Error) => { cleanup(); reject(e) }
    const onAbort = () => fail(new Cancelled())

    worker.onmessage = ({ data }: MessageEvent<ProgramMessage>) => {
      switch (data.type) {
        case 'start':
          clearTimeout(timer)
          startedAt = performance.now()
          timer = setTimeout(() => finish('timeout', -1), opts.timeout ?? RUN_TIMEOUT)
          break
        case 'out': {
          const text = data.text.slice(0, OUTPUT_LIMIT - size)
          size += text.length
          if (data.fd === 1) stdout += text
          else stderr += text
          if (size >= OUTPUT_LIMIT) finish('output-limit', -1)
          break
        }
        case 'done': finish(data.outcome ?? 'exit', data.exitCode); break
        case 'unavailable': fail(new RunnerUnavailable(data.message)); break
      }
    }
    worker.onerror = e => {
      e.preventDefault()
      if (!opts.onScriptError) { fail(new RunnerUnavailable(e.message || 'Не удалось загрузить среду запуска.')); return }
      stderr += opts.onScriptError(e)
      finish('exit', 1)
    }
    if (opts.signal?.aborted) { onAbort(); return }
    opts.signal?.addEventListener('abort', onAbort)
    opts.start?.(worker)
  })
}
