Staticcheck находит больше, чем `go vet`: неиспользуемые функции, сравнения, которые всегда истинны, устаревшие вызовы, лишние сложности. У себя:

```text
go install honnef.co/go/tools/cmd/staticcheck@latest
staticcheck ./...
main.go:12:6: func helper is unused (U1000)
main.go:20:5: should omit comparison to bool constant, can be simplified to ok (S1002)
```

В скобках код проверки: `SA` — вероятные ошибки, `S` — упрощения, `ST` — стиль, `U` — неиспользуемое. Подробности покажет `staticcheck -explain S1002`.

Если сообщение неуместно, его отключают для одного места и объясняют причину: `//lint:ignore SA1019 ждём замену в версии 2`.
