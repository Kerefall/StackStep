#!/usr/bin/env bash
# Сборка сервера на Vercel. В продакшене заодно обновляет схему, админа и курсы в БД.
set -euo pipefail
cd "$(dirname "$0")"
CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o "${VERCEL_OUTPUT_FILE:-bin/server}" ./cmd/server
if [ "${VERCEL_ENV:-}" = production ]; then
  env -u GOOS -u GOARCH CONTENT_DIR=../content go run ./cmd/server -sync
fi
