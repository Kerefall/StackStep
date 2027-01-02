Пакет `fmt` проверяет, есть ли у значения метод `String() string`. Если есть, печатает его результат. Этот интерфейс называется `fmt.Stringer`:

```go
package main

import "fmt"

type Money int

func (m Money) String() string {
	return fmt.Sprintf("%d.%02d ₽", int(m)/100, int(m)%100)
}

type Level int

const (
	Low Level = iota
	High
)

func (l Level) String() string {
	return [...]string{"низкий", "высокий"}[l]
}

func main() {
	fmt.Println(Money(12505), High)
	fmt.Printf("%v %d\n", Low, Low)
}
```

Вывод:

```text
125.05 ₽ высокий
низкий 0
```

Удобно для сумм, статусов, дат: вместо загадочной единицы в журнале будет слово.

Внутри `String` не печатайте само значение через `%v` или `%s`: `fmt` снова вызовет `String`, и получится бесконечная рекурсия. Поэтому в примере стоит `int(m)`.

Обратите внимание на получателя. Если объявить `func (m *Money) String()`, метод будет только у указателя, и `fmt.Println(Money(5))` напечатает обычное число.
