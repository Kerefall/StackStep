Тип `bool` хранит `true` или `false`. Обычно такие значения появляются не сами, а как результат сравнения, и их можно сохранить в переменную:

```go
package main

import "fmt"

func main() {
	balance, price := 500, 700
	enough := balance >= price
	fmt.Println(enough, !enough)
	fmt.Println(balance == 500, balance != 500)
}
```

Вывод:

```text
false true
true false
```

`==` проверяет равенство, `!=` — неравенство, `!` меняет истину на ложь.

Go не превращает числа в логические значения и обратно: `bool(1)` не скомпилируется. Если нужно узнать, что число не ноль, так и пишут: `n != 0`.
