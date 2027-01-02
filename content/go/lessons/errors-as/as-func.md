`errors.Is` отвечает на вопрос «та ли это ошибка», а `errors.As` — «есть ли внутри ошибка такого типа». Если есть, она записывается в вашу переменную, и можно прочитать поля:

```go
package main

import (
	"errors"
	"fmt"
	"strconv"
)

func readAge(s string) (int, error) {
	n, err := strconv.Atoi(s)
	if err != nil {
		return 0, fmt.Errorf("возраст: %w", err)
	}
	return n, nil
}

func main() {
	_, err := readAge("сорок")

	var numErr *strconv.NumError
	if errors.As(err, &numErr) {
		fmt.Println("не число:", numErr.Num)
	}
	fmt.Println(errors.Is(err, strconv.ErrSyntax))
}
```

Вывод:

```text
не число: сорок
true
```

Второй аргумент — **адрес** переменной нужного типа. Раз ошибка возвращается как `*strconv.NumError`, переменная имеет тот же тип, а передаётся `&numErr`.

Обычное утверждение `err.(*strconv.NumError)` здесь не сработало бы: снаружи обёртка.

Несколько ошибок разом объединяет `errors.Join(err1, err2)`. И `Is`, и `As` заглядывают в каждую.
