# syntax=docker/dockerfile:1

# Компилятор Go под WebAssembly для запуска кода в браузере.
FROM golang:1.25-bookworm AS go-runtime
ENV GOTOOLCHAIN=local
WORKDIR /src/frontend
COPY frontend/scripts/ scripts/
RUN bash scripts/build-go-toolchain.sh

# .NET и Roslyn под WebAssembly. Скрипт пишет в frontend/public/runtimes/csharp.
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS csharp-runtime
ENV DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1
WORKDIR /src/frontend
COPY frontend/scripts/ scripts/
COPY frontend/src/runners/csharp/ src/runners/csharp/
RUN bash scripts/build-csharp-runtime.sh

FROM node:24-bookworm AS frontend
WORKDIR /src/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
# Из уроков сборка делает страницы для поисковиков.
COPY content/ ../content/
COPY --from=go-runtime /src/frontend/public/go-toolchain/ public/go-toolchain/
COPY --from=csharp-runtime /src/frontend/public/runtimes/csharp/ public/runtimes/csharp/
# Остальные среды (Python, React) собираются скриптами build-*.sh с доступом к node_modules.
RUN set -eu; for f in scripts/build-*.sh; do \
      case "$f" in */build-go-toolchain.sh|*/build-csharp-runtime.sh) continue ;; esac; \
      echo "== $f"; bash "$f"; \
    done
RUN npm run build
# Сжимаем заранее: на бесплатном тарифе мало CPU.
RUN find dist -type f -size +1k \
      \( -name '*.js' -o -name '*.mjs' -o -name '*.css' -o -name '*.html' -o -name '*.svg' -o -name '*.json' -o -name '*.wasm' -o -name '*.dat' \) \
      -exec sh -c 'for f; do [ -e "$f.gz" ] || gzip -9 -k "$f"; done' sh {} +

FROM golang:1.26.12-bookworm AS server
ENV GOTOOLCHAIN=local CGO_ENABLED=0
WORKDIR /src/backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download
COPY backend/ ./
RUN go build -trimpath -ldflags='-s -w' -o /out/server ./cmd/server

FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=server /out/server ./server
COPY --from=frontend /src/frontend/dist/ dist/
COPY content/ content/
# У бесплатного инстанса Render 512 МБ памяти.
ENV APP_ENV=production STATIC_DIR=/app/dist CONTENT_DIR=/app/content GOMEMLIMIT=400MiB
EXPOSE 8080
ENTRYPOINT ["/app/server"]
