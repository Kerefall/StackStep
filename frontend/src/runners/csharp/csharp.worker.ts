// Держит .NET с компилятором и выполняет программы по одной. Каждая программа — новая сборка,
// поэтому её статические поля чистые. Зависший или упавший воркер страница заменяет.
import { OutputBuffer } from '../output'
import { loadRuntime } from '../python/assets'
import { lockDown } from '../sandbox'
import type { Outcome } from '../types'
import { OUTPUT_LIMIT, type ProgramMessage } from '../worker-host'

export type CSharpRequest =
  | { type: 'load' }
  /** Прогревает компилятор, пока ученик читает условие. Ответа нет. */
  | { type: 'warm' }
  | { type: 'compile'; code: string; harness: string | null }
  | { type: 'run'; stdin: string }

export type CSharpMessage =
  | ProgramMessage
  | { type: 'download'; loaded: number; total: number }
  | { type: 'prepare' }
  | { type: 'ready' }
  | { type: 'compiled'; errors: string }
  /** Среда остановилась вместе с программой, воркер больше не годится. */
  | { type: 'crashed'; outcome: Outcome }

interface Host {
  Compile(code: string, harness: string | null): Promise<string>
  Run(stdin: string, output: (fd: 1 | 2, text: string) => void): Promise<number>
}
interface DotnetBuilder {
  withEnvironmentVariable(name: string, value: string): DotnetBuilder
  withConfig(config: object): DotnetBuilder
  withModuleConfig(config: object): DotnetBuilder
  withResourceLoader(load: (type: string, name: string, uri: string) => string | Promise<Response>): DotnetBuilder
  create(): Promise<{ getConfig(): { mainAssemblyName: string }; getAssemblyExports(name: string): Promise<{ Host: Host }> }>
}

const EAGER_WRITES = 1000
const WARM_UP = 'static class A { public static int[] F() => new[] { 1, 2 }.Select(x => x + 1).ToArray(); }'
const WARM_UP_CHECK = 'await Check.Test("", () => Check.Equal(2, A.F()[0]));'

const post = self.postMessage.bind(self) as (m: CSharpMessage) => void
let ready: Promise<Host> | null = null
let fatal = ''
let onCrash: (() => void) | null = null

async function load(): Promise<Host> {
  const { base, files } = await loadRuntime('csharp', (loaded, total) => { post({ type: 'download', loaded, total }) })
  post({ type: 'prepare' })
  const { dotnet } = await import(/* @vite-ignore */ `${base}dotnet.js`) as { dotnet: DotnetBuilder }
  const api = await dotnet
    .withEnvironmentVariable('TZ', 'UTC')
    .withConfig({ loadAllSatelliteResources: true })
    // Сюда среда пишет причину аварийной остановки, например переполнение стека.
    .withModuleConfig({
      print: () => undefined,
      printErr: (s: string) => {
        if (fatal.length < 2000) fatal += `${s}\n`
        if (s.includes('FATAL UNHANDLED EXCEPTION')) onCrash?.()
      },
      onAbort: () => onCrash?.(), onExit: () => onCrash?.(),
    })
    .withResourceLoader((type, _name, uri) => {
      if (type === 'dotnetjs') return uri
      const data = files.get(new URL(uri, base).href.slice(base.length))
      return Promise.resolve(data
        ? new Response(data, { headers: { 'Content-Type': 'application/wasm' } })
        : new Response(null, { status: 404 }))
    })
    .create()
  const { Host } = await api.getAssemblyExports(api.getConfig().mainAssemblyName)
  files.clear()
  lockDown(self)
  return Host
}

async function run(host: Host, stdin: string): Promise<void> {
  const out = new OutputBuffer((fd, text) => { post({ type: 'out', fd, text }) }, OUTPUT_LIMIT)
  let writes = 0
  const timer = setInterval(() => { out.flush() }, 100)
  let over = false
  const crash = (e?: unknown) => {
    if (over) return
    over = true
    clearInterval(timer)
    out.flush()
    const text = `${fatal}${e === undefined ? '' : String(e)}`
    if (e instanceof RangeError || /StackOverflow|stack overflow|call stack|recursion/i.test(text)) { post({ type: 'crashed', outcome: 'stack-overflow' }); return }
    const reason = /Unhandled Exception:\s*(.+)/.exec(text)?.[1] ?? text.slice(0, 2000)
    post({ type: 'out', fd: 2, text: `Unhandled exception. ${reason}\n` })
    post({ type: 'crashed', outcome: 'exit' })
  }
  onCrash = crash
  const onError = (e: Event) => { e.preventDefault(); crash((e as PromiseRejectionEvent).reason ?? (e as ErrorEvent).error) }
  self.addEventListener('error', onError)
  self.addEventListener('unhandledrejection', onError)
  post({ type: 'start' })
  try {
    const exitCode = await host.Run(stdin, (fd, text) => {
      out.write(fd, text)
      if (writes++ < EAGER_WRITES) out.flush()
    })
    if (over) return
    over = true
    out.flush()
    post({ type: 'done', exitCode: exitCode & 0xFF })
  } catch (e) { crash(e) } finally {
    onCrash = null
    clearInterval(timer)
    self.removeEventListener('error', onError)
    self.removeEventListener('unhandledrejection', onError)
  }
}

// Не self.onmessage: увидев его, dotnet.js принимает воркер за свой поток и запуск зависает.
self.addEventListener('message', async ({ data }: MessageEvent<CSharpRequest>) => {
  let host: Host
  try { host = await (ready ??= load()) } catch (e) {
    ready = null
    post({ type: 'unavailable', message: `Не удалось загрузить .NET (${(e as Error).message}). Проверьте соединение и попробуйте ещё раз.` })
    return
  }
  try {
    switch (data.type) {
      case 'load': post({ type: 'ready' }); break
      case 'warm': await host.Compile(WARM_UP, WARM_UP_CHECK); break
      case 'compile': post({ type: 'compiled', errors: await host.Compile(data.code, data.harness) }); break
      case 'run': await run(host, data.stdin); break
    }
  } catch (e) {
    post({ type: 'unavailable', message: `Компилятор C# остановился: ${(e as Error).message}` })
  }
})
