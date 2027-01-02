Обратно работает `json.Unmarshal`. Он записывает данные в вашу переменную, поэтому ждёт её адрес:

```go
package main

import (
	"encoding/json"
	"fmt"
)

type Config struct {
	Host    string `json:"host"`
	Port    int    `json:"port"`
	Timeout *int   `json:"timeout"`
}

func main() {
	text := `{"host": "local", "debug": true}`
	cfg := Config{Port: 8080}
	err := json.Unmarshal([]byte(text), &cfg)
	fmt.Println(cfg.Host, cfg.Port, cfg.Timeout == nil, err)

	err = json.Unmarshal([]byte(`{"port": "80"}`), &cfg)
	fmt.Println(err != nil)
}
```

Вывод:

```text
local 8080 true <nil>
true
```

- Лишние поля, как `debug`, молча пропускаются.
- Отсутствующие поля сохраняют прежнее значение. Так удобно задавать умолчания: `Port` остался 8080.
- Поле-указатель помогает отличить «не прислали» от нуля: останется `nil`.
- Строка вместо числа — ошибка.

`Unmarshal` проверяет только форму. Что порт положителен, а имя не пустое, проверяете вы сами.

Для JSON неизвестного вида подойдёт `map[string]any`, числа в нём станут `float64`. Из потока, например из тела запроса, читает `json.NewDecoder(r).Decode(&v)`.
