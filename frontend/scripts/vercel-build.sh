#!/usr/bin/env bash
# Сборка сайта на Vercel: ставит Go и .NET во временную папку, собирает среды выполнения и фронтенд.
set -euo pipefail
cd "$(dirname "$0")/.."
tools="$(mktemp -d)"
trap 'rm -rf "$tools"' EXIT
fetch() { # url, алгоритм, сумма, каталог
  curl -fsSL --retry 3 -o "$tools/a.tgz" "$1"
  echo "$3  $tools/a.tgz" | "$2" -c - >/dev/null
  mkdir -p "$4" && tar -xzf "$tools/a.tgz" -C "$4" && rm "$tools/a.tgz"
}
fetch https://go.dev/dl/go1.25.2.linux-amd64.tar.gz sha256sum \
  d7fa7f8fbd16263aa2501d681b11f972a5fd8e811f7b10cb9b26d031a3d7454b "$tools"
fetch https://builds.dotnet.microsoft.com/dotnet/Sdk/10.0.405/dotnet-sdk-10.0.405-linux-x64.tar.gz sha512sum \
  04194d97c08e371b9a91fa0617ad23dc6b228d3f7c776201c01af1433d569f95f3f30c88c6617c3bbc70f54eb8b4c4333a8b02bdb3ec80fb684dce54e2a37da5 "$tools/dotnet"
export GOROOT="$tools/go" GOPATH="$tools/gopath" GOCACHE="$tools/gocache" GOTOOLCHAIN=local
export DOTNET_ROOT="$tools/dotnet" DOTNET_CLI_TELEMETRY_OPTOUT=1 DOTNET_NOLOGO=1 DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1
export NUGET_PACKAGES="$tools/nuget" PATH="$tools/go/bin:$tools/dotnet:$PATH"
for f in scripts/build-*.sh; do echo "== $f"; bash "$f"; done
npm run build
