// Воркер с симулятором: любая команда ученика ограничена по времени, зависший воркер уничтожается.
import { Cancelled, RunnerUnavailable } from '../types'
import { RUN_TIMEOUT } from '../worker-host'
import type { Condition } from './sim'

export type WorkerRequest =
  | { type: 'check'; setup: string; code: string; verify: Condition[] }
  | { type: 'open'; setup: string; log: string }
  | { type: 'exec'; input: string }
  | { type: 'complete'; line: string }
export type WorkerReply = { type: 'start' } | { type: 'done'; value: unknown } | { type: 'error'; message: string }

export class Timeout extends Error {}

const BOOT_TIMEOUT = 20_000

export class Host {
  private worker: Worker | null = null
  private queue: Promise<unknown> = Promise.resolve()
  private disposed = false

  get alive(): boolean { return !!this.worker }

  /** Запросы выполняются по одному. */
  call<T>(request: WorkerRequest, opts: { signal?: AbortSignal; timeout?: number } = {}): Promise<T> {
    const turn = this.queue.then(() => this.send<T>(request, opts.signal, opts.timeout ?? RUN_TIMEOUT))
    this.queue = turn.catch(() => undefined)
    return turn
  }

  dispose(): void {
    this.disposed = true
    this.kill()
  }

  private kill(): void {
    this.worker?.terminate()
    this.worker = null
  }

  private send<T>(request: WorkerRequest, signal: AbortSignal | undefined, timeout: number): Promise<T> {
    return new Promise((resolve, reject) => {
      if (this.disposed || signal?.aborted) { reject(new Cancelled()); return }
      const worker = this.worker ??= new Worker(new URL('./git.worker.ts', import.meta.url), { type: 'module' })
      let timer = setTimeout(() => { fail(new RunnerUnavailable('Git не загрузился. Проверьте соединение и попробуйте ещё раз.')) }, BOOT_TIMEOUT)
      const done = () => {
        clearTimeout(timer)
        signal?.removeEventListener('abort', onAbort)
        worker.onmessage = worker.onerror = null
      }
      const fail = (e: Error) => { done(); this.kill(); reject(e) }
      const onAbort = () => { fail(new Cancelled()) }
      worker.onerror = e => { e.preventDefault(); fail(new RunnerUnavailable('Git остановился с ошибкой.')) }
      worker.onmessage = ({ data }: MessageEvent<WorkerReply>) => {
        if (data.type === 'start') {
          clearTimeout(timer)
          timer = setTimeout(() => { fail(new Timeout()) }, timeout)
        } else if (data.type === 'done') { done(); resolve(data.value as T) }
        else fail(new RunnerUnavailable(data.message))
      }
      signal?.addEventListener('abort', onAbort)
      worker.postMessage(request)
    })
  }
}
