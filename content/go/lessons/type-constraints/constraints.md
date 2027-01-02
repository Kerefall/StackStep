Со значением типа `T any` нельзя ни сложить, ни сравнить: вдруг это функция? Нужные операции разрешает **ограничение**:

```go
package main

import (
	"cmp"
	"fmt"
)

type Number interface {
	~int | ~int64 | ~float64
}

func sum[T Number](nums ...T) T {
	var total T
	for _, n := range nums {
		total += n
	}
	return total
}

func biggest[T cmp.Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}

type Rubles int

func main() {
	fmt.Println(sum(1, 2, 3), sum(0.5, 0.25))
	fmt.Println(sum(Rubles(10), Rubles(5)))
	fmt.Println(biggest("арбуз", "вишня"))
}
```

Вывод:

```text
6 0.75
15
вишня
```

- `comparable` — типы, которые сравниваются через `==`; нужен, например, для ключей `map`.
- `cmp.Ordered` — числа и строки, для которых есть `<`.
- Свой список типов пишут через `|`. Знак `~` добавляет типы, **основанные** на указанном: без него `Rubles` не подошёл бы.

Берите самое слабое ограничение, которого хватает телу функции. Для минимума и максимума, кстати, есть встроенные `min` и `max`.
