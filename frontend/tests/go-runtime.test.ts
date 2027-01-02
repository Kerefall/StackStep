// Настоящий компилятор Go в Node. Нужен собранный public/go-toolchain (npm run go-toolchain).
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { beforeAll, describe, expect, it } from 'vitest'
import { explainGoBuild, explainGoRun } from '../src/runners/explain'
import { buildGo, type Manifest, type Toolchain } from '../src/runners/go/build'
import { execGo, loadWasmExec } from '../src/runners/go/exec'
import { createMemFS } from '../src/runners/go/memfs'

const dir = new URL('../public/go-toolchain/', import.meta.url)
const available = existsSync(new URL('manifest.json', dir))

describe.skipIf(!available)('Go', () => {
  let tc: Toolchain
  beforeAll(async () => {
    const manifest = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8')) as Manifest
    const asset = (f: string) => readFileSync(fileURLToPath(new URL(`${manifest.hash}/${f}`, dir)))
    await loadWasmExec(new URL(`${manifest.hash}/${manifest.wasmExec}`, dir).href, '/work')
    tc = {
      manifest, packages: asset(manifest.packages.file),
      compile: await WebAssembly.compile(asset(manifest.compile.file)), link: await WebAssembly.compile(asset(manifest.link.file)),
    }
  })
  const run = async (code: string, stdin = '', harness?: string) => {
    const files = [{ name: 'main.go', code }, ...(harness ? [{ name: 'check.go', code: harness }] : [])]
    const b = await buildGo(tc, files)
    if (!b.ok) return { build: explainGoBuild(b.output, !!harness), stdout: '', code: -1, problem: undefined }
    let stdout = '', stderr = ''
    const mem = createMemFS({ cwd: '/work', stdin: new TextEncoder().encode(stdin), onOutput: (fd, d) => { const t = Buffer.from(d).toString(); if (fd === 1) stdout += t; else stderr += t } })
    const code2 = await execGo(await WebAssembly.compile(b.wasm), ['main'], mem)
    return { stdout, code: code2, stderr, problem: explainGoRun({ outcome: 'exit', exitCode: code2, stdout, stderr, ms: 0 }), build: undefined }
  }

  it('читает stdin', async () => {
    const r = await run('package main\nimport ("bufio"; "fmt"; "os")\nfunc main() { s := bufio.NewScanner(os.Stdin); n := 0; for s.Scan() { n += len(s.Text()) }; fmt.Println("итого", n) }', 'ab\ncde\n')
    expect(r).toMatchObject({ stdout: 'итого 5\n', code: 0 })
  })
  it('горутины, Sleep, sync и context', async () => {
    const r = await run(`package main
import ("context"; "errors"; "fmt"; "sync"; "time")
func main() {
	var wg sync.WaitGroup; var mu sync.Mutex; n := 0
	for i := range 50 { wg.Add(1); go func() { defer wg.Done(); time.Sleep(time.Millisecond); mu.Lock(); n += i; mu.Unlock() }() }
	wg.Wait()
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond); defer cancel()
	select { case <-ctx.Done(): fmt.Println(n, errors.Is(ctx.Err(), context.DeadlineExceeded)); case <-time.After(5*time.Second): fmt.Println("late") }
}`)
    expect(r).toMatchObject({ stdout: '1225 true\n', code: 0 })
  })
  it('сообщает строку ошибки компиляции', async () => {
    const r = await run('package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println(x)\n\tvar s string = 1\n}\n')
    expect(r.build).toMatchObject({ kind: 'compile', line: 6 })
    expect(r.build!.text).toMatch(/^main\.go:6:14: undefined: x\nmain\.go:7:/)
  })
  it('объясняет недоступный пакет и отсутствие main', async () => {
    expect((await run('package main\nimport "net/http"\nfunc main() { http.Get("x") }')).build!.text).toContain('пакет net/http недоступен в браузере')
    expect((await run('package main\nfunc f() {}')).build!.text).toContain('В программе нет функции main()')
  })
  it('сообщает панику со строкой и код завершения', async () => {
    expect((await run('package main\nfunc main() {\n\ta := []int{}\n\ti := 3\n\t_ = a[i]\n}')).problem).toMatchObject({ title: 'Паника во время выполнения', line: 5 })
    expect((await run('package main\nimport "os"\nfunc main() { os.Exit(3) }')).problem!.title).toContain('3')
  })
  it('находит взаимную блокировку', async () => {
    const r = await run('package main\nimport "time"\nfunc main() {\n\ttime.Sleep(30*time.Millisecond)\n\tch := make(chan int)\n\tch <- 1\n}')
    expect(r.problem).toMatchObject({ title: 'Взаимная блокировка: все горутины ждут', line: 6 })
    const bare = await run('package main\n\nfunc main() {\n\tch := make(chan int)\n\t<-ch\n}')
    expect(bare.problem).toMatchObject({ title: 'Взаимная блокировка: все горутины ждут', line: 5 })
  })
  it('компилирует код вместе с проверкой', async () => {
    const check = 'package main\nimport "fmt"\nfunc main() { if sum(2, 3) == 5 { fmt.Println("##PASS a") } }'
    expect((await run('package main\nfunc sum(a, b int) int { return a + b }', '', check)).stdout).toBe('##PASS a\n')
    expect((await run('package main\nfunc summ(a, b int) int { return a + b }', '', check)).build!.text).toContain('Сверьте имена')
    expect((await run('package main\nfunc sum(a, b int) int { return a + b }\nfunc main() {}', '', check)).build!.text).toContain('Уберите свою')
  })
})
