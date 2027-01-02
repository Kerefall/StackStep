import { RunnerUnavailable } from '../types'

/** Файлы сборки scripts/build-react-runtime.sh. */
export interface Manifest { worker: string; sandbox: string }

let pending: Promise<Manifest> | undefined

export function loadManifest(): Promise<Manifest> {
  pending ??= (async () => {
    const r = await fetch('/runtimes/react/manifest.json')
    if (!r.ok) throw new Error(String(r.status))
    return await r.json() as Manifest
  })().catch(() => {
    pending = undefined
    throw new RunnerUnavailable('Не удалось загрузить среду React. Проверьте соединение и попробуйте ещё раз.')
  })
  return pending
}
