#!/usr/bin/env bash
# Собирает компилятор, линкер и пакеты Go под js/wasm для запуска в браузере.
# Нужны только bash и Go 1.25 с исходниками стандартной библиотеки.
set -euo pipefail

PACKAGES="fmt strings strconv errors sort math math/rand os bufio bytes time sync sync/atomic context unicode unicode/utf8 slices maps cmp encoding/json regexp io testing reflect container/heap container/list"

scripts_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="${1:-$scripts_dir/../public/go-toolchain}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/stackstep-go.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

export GOFLAGS= GOWORK=off GO111MODULE=on CGO_ENABLED=0
cd "$scripts_dir/pack-go-toolchain"
unset GOOS GOARCH

echo "Собираю compile и link (js/wasm)..."
GOOS=js GOARCH=wasm go build -trimpath -ldflags='-s -w' -o "$tmp/compile.wasm" cmd/compile
GOOS=js GOARCH=wasm go build -trimpath -ldflags='-s -w' -o "$tmp/link.wasm" cmd/link

echo "Собираю пакеты..."
# shellcheck disable=SC2086
GOOS=js GOARCH=wasm go list -trimpath -export -deps -f '{{if .Export}}{{.ImportPath}} {{.Export}}{{end}}' $PACKAGES > "$tmp/exports.txt"

cp "$(go env GOROOT)/lib/wasm/wasm_exec.js" "$tmp/wasm_exec.js"

echo "Упаковываю..."
# shellcheck disable=SC2086
go run . -in "$tmp" -out "$out" -version "$(go env GOVERSION)" $PACKAGES
