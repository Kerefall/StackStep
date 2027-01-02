import { useEffect, useRef, useState } from 'react'
import { compile, mapStack } from './compile'
import { guardLoops } from './guard'
import { loadManifest } from './manifest'
import type { FromSandbox, ToSandbox } from './protocol'
import type { PreviewProps } from '../types'
import s from './Preview.module.css'

const DEBOUNCE = 600
const HANG_TIMEOUT = 5000
/** Среда просмотра весит больше мегабайта: на медленной сети ей нужно время. */
const LOAD_TIMEOUT = 30_000
const MAX_LINE = 2000
const MAX_LOG = 100

interface Job { id: number; js: string; lineCount: number }
interface Trouble { text: string; line?: number }

/** Каждый запуск — новый iframe: таймеры и подписки прошлой версии исчезают вместе с ним. */
function Frame({ job, src, onLog, onTrouble }: {
  job: Job; src: string; onLog: (text: string) => void; onTrouble: (t: Trouble) => void
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  const [height, setHeight] = useState(120)
  const [dead, setDead] = useState(false)

  useEffect(() => {
    const frame = ref.current
    if (!frame || dead) return
    // У песочницы непрозрачный origin, поэтому адресат '*', а отправителя сверяем по окну.
    const send = (m: ToSandbox) => { frame.contentWindow?.postMessage(m, '*') }
    let waiting = 0
    let ready = false
    let loading = 0
    const watchdog = setInterval(() => {
      if (document.hidden) { waiting = 0; return }
      // Пока среда не загрузилась, отвечать некому: это не зависший код.
      if (!ready) {
        if (++loading * 1000 >= LOAD_TIMEOUT) { setDead(true); onTrouble({ text: 'Просмотр не загрузился. Проверьте соединение и перезагрузите страницу.' }) }
        return
      }
      if (waiting && performance.now() - waiting > HANG_TIMEOUT) {
        setDead(true)
        onTrouble({ text: 'Просмотр не отвечает и остановлен. Возможно, цикл не заканчивается. Если следующий запуск не появится, перезагрузите страницу.' })
      } else if (!waiting) { waiting = performance.now(); send({ type: 'ping' }) }
    }, 1000)
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.contentWindow) return
      const m = e.data as FromSandbox
      switch (m?.type) {
        case 'ready': ready = true; send({ type: 'render', js: job.js }); break
        case 'pong': waiting = 0; break
        case 'size': if (Number.isFinite(m.height)) setHeight(Math.min(Math.max(m.height, 80), 600)); break
        case 'log': onLog(String(m.text).slice(0, MAX_LINE)); break
        case 'error': {
          const { text, line } = mapStack(String(m.text), job.lineCount, 1)
          onTrouble({ text: text.trim().split('\n').slice(0, 6).join('\n'), line })
          break
        }
      }
    }
    window.addEventListener('message', onMessage)
    return () => { window.removeEventListener('message', onMessage); clearInterval(watchdog) }
  }, [job, dead, onLog, onTrouble])

  return dead ? null : <iframe ref={ref} className={s.frame} title="Просмотр компонента" src={src} sandbox="allow-scripts" style={{ height }} />
}

export default function Preview({ code }: PreviewProps) {
  const [src, setSrc] = useState('')
  const [job, setJob] = useState<Job | null>(null)
  const [trouble, setTrouble] = useState<Trouble | null>(null)
  const [log, setLog] = useState<string[]>([])
  const [restarts, setRestarts] = useState(0)
  const first = useRef(true)

  useEffect(() => {
    let live = true
    loadManifest().then(m => { if (live) setSrc(`/react-sandbox.html#${m.sandbox}`) }, (e: unknown) => { if (live) setTrouble({ text: (e as Error).message }) })
    return () => { live = false }
  }, [restarts])

  useEffect(() => {
    const timer = setTimeout(() => {
      first.current = false
      const r = compile(code)
      setLog([])
      if ('error' in r) { setTrouble({ text: r.error, line: r.line }); return }
      setTrouble(null)
      setJob(old => ({ id: (old?.id ?? 0) + 1, js: guardLoops(r.js), lineCount: code.split('\n').length }))
    }, first.current ? 0 : DEBOUNCE)
    return () => { clearTimeout(timer) }
  }, [code, restarts])

  // Стабильные функции: иначе Frame переподписывался бы на каждое сообщение.
  const [onLog] = useState(() => (text: string) => { setLog(l => l.length < MAX_LOG ? [...l, text] : l) })
  const [onTrouble] = useState(() => (t: Trouble) => { setTrouble(old => old ?? t) })

  return (
    <section className={s.preview} aria-label="Просмотр">
      <header className={s.head}>
        <h3>Просмотр</h3>
        <button type="button" className="button small quiet" onClick={() => { setRestarts(n => n + 1) }}>Запустить заново</button>
      </header>
      {job && src ? <Frame key={job.id} job={job} src={src} onLog={onLog} onTrouble={onTrouble} /> : !trouble && <p className={s.wait}>Загружаю React…</p>}
      <div role="status">
        {trouble && <pre className={s.error}>{trouble.line ? `Строка ${trouble.line}. ` : ''}{trouble.text}</pre>}
      </div>
      {log.length > 0 && <pre className={s.log} aria-label="Консоль" tabIndex={0}>{log.join('')}</pre>}
    </section>
  )
}
