Zerolog пишет JSON почти без выделений памяти. Запись собирают цепочкой. У себя: `go get github.com/rs/zerolog`.

```go
logger := zerolog.New(os.Stdout).With().Timestamp().Str("service", "pay").Logger()

logger.Info().Int("order", 42).Msg("заказ создан")
logger.Error().Err(err).Str("bank", "север").Msg("отказ")
```

Каждое поле имеет тип: `Str`, `Int`, `Dur`, `Err`. Поэтому перепутать ключ и значение нельзя.

Главная ловушка: пока не вызван `Msg` или `Send`, **ничего не запишется**. Строка `logger.Info().Int("order", 42)` молча пропадёт.

Для чтения глазами при разработке есть `zerolog.ConsoleWriter`, он медленнее и в рабочей среде не нужен.
