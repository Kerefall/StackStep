Программу для Linux можно собрать на Windows или macOS. Достаточно двух переменных окружения: `GOOS` — система, `GOARCH` — процессор.

```text
GOOS=linux GOARCH=amd64 go build -o app-linux .
GOOS=windows GOARCH=amd64 go build -o app.exe .
GOOS=darwin GOARCH=arm64 go build -o app-mac .
```

Так пишут в bash и zsh. В PowerShell переменные задают отдельно: `$env:GOOS = "linux"`.

Все сочетания покажет `go tool dist list`. Среди них есть и `js/wasm`: компилятор Go в этом курсе работает у вас в браузере именно так.

Сложности начинаются, если проект использует код на C: тогда нужен ещё и компилятор C для целевой системы. При кросс-компиляции такая связь по умолчанию выключена, `CGO_ENABLED=0`. Чистому Go это не мешает.
