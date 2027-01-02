import type { MemFS } from './memfs'

interface GoInstance {
  argv: string[]
  env: Record<string, string>
  importObject: WebAssembly.Imports
  exit: (code: number) => void
  exited?: boolean
  _pendingEvent: unknown
  _scheduledTimeouts: Map<number, unknown>
  _resume: () => void
  run: (i: WebAssembly.Instance) => Promise<void>
}

const g = globalThis as unknown as Record<string, unknown> & { Go?: new () => GoInstance }

/** Загружает wasm_exec.js. Он берёт fs, process и path из globalThis при старте программы. */
export async function loadWasmExec(url: string, cwd: string): Promise<void> {
  if (g.Go) return
  const unsupported = () => { throw Object.assign(new Error('not implemented'), { code: 'ENOSYS' }) }
  g.fs = {}
  g.process ??= {
    getuid: () => 0, getgid: () => 0, geteuid: () => 0, getegid: () => 0, getgroups: unsupported,
    pid: 1, ppid: 0, umask: () => 0o22, cwd: () => cwd, chdir: unsupported,
  }
  g.path ??= { resolve: (...p: string[]) => p.reduce((a, b) => (b.startsWith('/') ? b : `${a}/${b}`), cwd) }
  await import(/* @vite-ignore */ url)
}

export async function execGo(module: WebAssembly.Module, argv: string[], mem: MemFS, env: Record<string, string> = {}): Promise<number> {
  if (!g.Go) throw new Error('wasm_exec.js не загружен')
  g.fs = mem.fs
  const go = new g.Go()
  go.argv = argv
  go.env = { ...env }
  let code = 0
  go.exit = c => { code = c }
  const instance = await WebAssembly.instantiate(module, go.importObject)
  // Все операции fs синхронные, поэтому без таймеров разбудить программу некому: это взаимная блокировка.
  const watchdog = setInterval(() => {
    if (go.exited || go._scheduledTimeouts.size > 0) return
    clearInterval(watchdog)
    go._pendingEvent = { id: 0 }
    go._resume()
  }, 20)
  try {
    await go.run(instance)
  } finally {
    clearInterval(watchdog)
  }
  return code
}
