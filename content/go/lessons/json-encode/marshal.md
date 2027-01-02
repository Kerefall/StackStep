JSON — текстовый формат, которым обмениваются сервисы. Из структуры его собирает `json.Marshal`:

```go
package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	ID       int      `json:"id"`
	Name     string   `json:"name"`
	Email    string   `json:"email,omitempty"`
	Tags     []string `json:"tags"`
	Password string   `json:"-"`
	token    string
}

func main() {
	u := User{ID: 7, Name: "Ира", Password: "секрет", token: "x"}
	data, err := json.Marshal(u)
	fmt.Println(string(data), err)
}
```

Вывод:

```text
{"id":7,"name":"Ира","tags":null} <nil>
```

Строка в обратных кавычках после типа — **тег**. Сам язык его не использует, а пакет `json` читает оттуда настройки: имя поля, `omitempty` — пропустить пустое значение, `-` — не записывать никогда.

Поля со строчной буквы, как `token`, в JSON не попадают вообще: другим пакетам они недоступны.

Пустой срез получился `null`, потому что он `nil`. Если получателю нужен `[]`, присвойте `[]string{}`.

`Marshal` возвращает байты. Вариант с отступами — `json.MarshalIndent(u, "", "  ")`.
