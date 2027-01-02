#!/usr/bin/env bash
# Готовит Pyodide (Python 3.13 в WebAssembly) для раздачи с нашего домена.
# Нужны bash, npm, node и tar. Результат: public/runtimes/python/<hash>/ и manifest.json.
set -euo pipefail

VERSION=0.29.5
INTEGRITY=sha512-TkYrUv9m8QmfImADKRmpwZulL48E0uUaBSO+dvRQKyAJc0qh9gu7jn8btyHPh3NZm1r2IH2YrJhIr7Q2B9urAw==

scripts_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="${1:-$scripts_dir/../public/runtimes/python}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/stackstep-python.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

cd "$tmp"
echo "Скачиваю pyodide@$VERSION..."
npm pack --silent "pyodide@$VERSION" > /dev/null
mkdir package-files
tar -xzf "pyodide-$VERSION.tgz" -C package-files

cat > pack.mjs <<'JS'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { gzipSync } from 'node:zlib'

const [out, version, integrity, driver] = process.argv.slice(2)
const actual = 'sha512-' + createHash('sha512').update(readFileSync(`pyodide-${version}.tgz`)).digest('base64')
if (actual !== integrity) throw new Error(`контрольная сумма pyodide не совпала: ${actual}`)
const pkg = join(process.cwd(), 'package-files', 'package')

// Стандартная библиотека в zip лежит исходниками. Модули, нужные при старте и в частых задачах, переводятся
// в байт-код: среда запускается быстрее. Весь байт-код добавил бы к загрузке 1,7 МБ.
const { loadPyodide } = await import(pathToFileURL(join(pkg, 'pyodide.mjs')).href)
const py = await loadPyodide({ indexURL: pkg })
py.FS.writeFile('/tmp/in.zip', readFileSync(join(pkg, 'python_stdlib.zip')))
py.runPython(readFileSync(driver, 'utf8'), { globals: py.toPy({ __name__: 'driver' }) })
py.runPython(`
import collections, dataclasses, datetime, decimal, functools, itertools, json, pathlib, random, re, sys, typing
LOADED = {m.__file__.split('.zip/')[1] for m in list(sys.modules.values()) if '.zip/' in (getattr(m, '__file__', None) or '')}
import importlib._bootstrap_external as ext, importlib.util, zipfile
SKIP = ('pydoc_data/', 'turtle', 'idlelib/', 'ensurepip/', 'tkinter/')
with zipfile.ZipFile('/tmp/in.zip') as src, zipfile.ZipFile('/tmp/out.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as dst:
    for info in sorted(src.infolist(), key=lambda i: i.filename):
        name = info.filename
        if info.is_dir() or name.startswith(SKIP): continue
        data = src.read(info)
        if name in LOADED:
            code = compile(data, '/lib/python313.zip/' + name, 'exec', dont_inherit=True)
            data = bytes(ext._code_to_hash_pyc(code, importlib.util.source_hash(data), False))
            name += 'c'
        entry = zipfile.ZipInfo(name, (2000, 1, 1, 0, 0, 0))
        entry.compress_type = zipfile.ZIP_DEFLATED
        dst.writestr(entry, data)
`)
const lock = JSON.parse(readFileSync(join(pkg, 'pyodide-lock.json'), 'utf8'))
const files = {
  'pyodide.mjs': readFileSync(join(pkg, 'pyodide.mjs')),
  'pyodide.asm.js': readFileSync(join(pkg, 'pyodide.asm.js')),
  'pyodide.asm.wasm': readFileSync(join(pkg, 'pyodide.asm.wasm')),
  'python_stdlib.zip': Buffer.from(py.FS.readFile('/tmp/out.zip')),
  // Дополнительные пакеты не раздаются, список пуст.
  'pyodide-lock.json': Buffer.from(JSON.stringify({ ...lock, packages: {} })),
}
const hash = createHash('sha256')
for (const [name, data] of Object.entries(files)) hash.update(name).update(data)
const id = hash.digest('hex').slice(0, 16)
mkdirSync(join(out, id), { recursive: true })
const list = Object.entries(files).map(([file, data]) => {
  const gz = gzipSync(data, { level: 9 })
  writeFileSync(join(out, id, file), data)
  writeFileSync(join(out, id, `${file}.gz`), gz)
  return { file, size: data.length, gzSize: gz.length }
})
writeFileSync(join(out, 'manifest.json'), JSON.stringify({ hash: id, version, files: list }, null, 2) + '\n')
for (const d of readdirSync(out, { withFileTypes: true })) if (d.isDirectory() && d.name !== id) rmSync(join(out, d.name), { recursive: true })
console.log(`Готово: ${id}, сжато ${(list.reduce((s, f) => s + f.gzSize, 0) / 1e6).toFixed(1)} МБ`)
process.exit(0)
JS
node pack.mjs "$out" "$VERSION" "$INTEGRITY" "$scripts_dir/../src/runners/python/driver.py"
