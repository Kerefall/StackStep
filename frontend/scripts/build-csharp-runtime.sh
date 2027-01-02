#!/usr/bin/env bash
# Собирает .NET и компилятор Roslyn под WebAssembly для запуска C# в браузере.
# Нужны bash, node и .NET SDK 10 (папка в переменной DOTNET10 или dotnet в PATH). Рабочие нагрузки не нужны.
# Результат: public/runtimes/csharp/<hash>/ и manifest.json.
set -euo pipefail

scripts_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="${1:-$scripts_dir/../public/runtimes/csharp}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/stackstep-csharp.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

dotnet=dotnet
if [ -n "${DOTNET10:-}" ]; then
  export DOTNET_ROOT="$DOTNET10"
  dotnet="$DOTNET10/dotnet"
fi
export DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_CLI_UI_LANGUAGE=en
if ! "$dotnet" --list-sdks 2>/dev/null | grep -qE '^[1-9][0-9]\.'; then
  echo "Нужен .NET SDK 10 или новее. Укажите его папку в переменной DOTNET10." >&2
  exit 1
fi

echo "Собираю .NET и Roslyn под WebAssembly..."
cd "$scripts_dir/../src/runners/csharp/wasm"
"$dotnet" publish runtime.csproj -c Release --disable-build-servers -v q -o "$tmp/out" \
  -p:BaseIntermediateOutputPath="$tmp/obj/" -p:BaseOutputPath="$tmp/bin/" -p:ContinuousIntegrationBuild=true

cat > "$tmp/pack.mjs" <<'JS'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { gzipSync } from 'node:zlib'

const [src, out] = process.argv.slice(2)
const names = readdirSync(src, { recursive: true }).filter(f => /\.(js|wasm|dat)$/.test(f)).sort()
if (!names.includes('dotnet.js')) throw new Error('в сборке нет dotnet.js')
const hash = createHash('sha256')
const files = names.map(file => { const data = readFileSync(join(src, file)); hash.update(file).update(data); return { file, data } })
const id = hash.digest('hex').slice(0, 16)
const list = files.map(({ file, data }) => {
  const to = join(out, id, file), gz = gzipSync(data, { level: 9 })
  mkdirSync(dirname(to), { recursive: true })
  writeFileSync(to, data)
  writeFileSync(`${to}.gz`, gz)
  return { file, size: data.length, gzSize: gz.length }
})
const version = /"(10\.[^"]+)"/.exec(readFileSync(join(src, 'dotnet.runtime.js'), 'utf8'))?.[1] ?? '10'
writeFileSync(join(out, 'manifest.json'), JSON.stringify({ hash: id, version, files: list }, null, 2) + '\n')
for (const d of readdirSync(out, { withFileTypes: true })) if (d.isDirectory() && d.name !== id) rmSync(join(out, d.name), { recursive: true })
console.log(`Готово: ${id}, файлов ${list.length}, сжато ${(list.reduce((s, f) => s + f.gzSize, 0) / 1e6).toFixed(1)} МБ`)
JS
node "$tmp/pack.mjs" "$tmp/out/wwwroot/_framework" "$out"
