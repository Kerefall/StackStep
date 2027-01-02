import { useEffect, useRef, useState } from 'react'
import { loadRunner } from '../runners/registry'
import { Cancelled, RunnerUnavailable, type Report, type RunRequest, type RunStatus } from '../runners/types'

export interface RunState { busy: boolean; status?: RunStatus; report?: Report; error?: string }

/** Один запуск за раз. Уход со страницы останавливает программу. */
export function useRun() {
  const [state, setState] = useState<RunState>({ busy: false })
  const controller = useRef<AbortController | null>(null)
  useEffect(() => () => { controller.current?.abort(); controller.current = null }, [])

  const start = async (request: RunRequest): Promise<Report | null> => {
    controller.current?.abort()
    const own = controller.current = new AbortController()
    const set = (s: RunState) => { if (controller.current === own) setState(s) }
    set({ busy: true })
    try {
      const runner = await loadRunner(request.task.language)
      const report = await runner.run(request, { signal: own.signal, onStatus: status => { set({ busy: true, status }) } })
      const current = controller.current === own
      set({ busy: false, report })
      return current ? report : null
    } catch (e) {
      if (e instanceof Cancelled) set({ busy: false })
      else set({ busy: false, error: e instanceof RunnerUnavailable ? e.message : 'Не удалось запустить код. Обновите страницу и попробуйте ещё раз.' })
      return null
    }
  }
  return { ...state, start, stop: () => { controller.current?.abort() }, clear: () => { setState({ busy: false }) } }
}
