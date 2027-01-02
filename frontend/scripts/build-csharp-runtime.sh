#!/usr/bin/env bash
# Собирает .NET и компилятор Roslyn под WebAssembly для запуска C# в браузере.
# Нужны bash, gzip и .NET SDK 10 (папка в переменной DOTNET10 или dotnet в PATH). Рабочие нагрузки не нужны.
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

# Упаковка без node: в образе .NET SDK его нет.
src="$tmp/out/wwwroot/_framework"
[ -f "$src/dotnet.js" ] || { echo "В сборке нет dotnet.js" >&2; exit 1; }
if command -v sha256sum > /dev/null; then sha256() { sha256sum "$@"; }; else sha256() { shasum -a 256 "$@"; }; fi
bytes() { wc -c < "$1" | tr -d ' '; }

cd "$src"
find . -type f \( -name '*.js' -o -name '*.wasm' -o -name '*.dat' \) | sed 's|^\./||' | LC_ALL=C sort > "$tmp/files"
id="$(while IFS= read -r f; do sha256 "$f"; done < "$tmp/files" | sha256 | cut -c1-16)"
version="$("$dotnet" --version)"

rm -rf "${out:?}"/*
total=0
entries=""
while IFS= read -r f; do
  to="$out/$id/$f"
  mkdir -p "$(dirname "$to")"
  cp "$f" "$to"
  gzip -9 -n -c "$f" > "$to.gz"
  gz="$(bytes "$to.gz")"
  total=$((total + gz))
  entries="$entries${entries:+,
}    { \"file\": \"$f\", \"size\": $(bytes "$f"), \"gzSize\": $gz }"
done < "$tmp/files"
printf '{\n  "hash": "%s",\n  "version": "%s",\n  "files": [\n%s\n  ]\n}\n' "$id" "$version" "$entries" > "$out/manifest.json"
echo "Готово: $id, файлов $(wc -l < "$tmp/files" | tr -d ' '), сжато $((total / 1000)) КБ"
