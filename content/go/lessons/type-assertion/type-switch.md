Когда вариантов несколько, удобен `switch` по типу. В каждой ветке переменная получает свой тип:

```go
package main

import "fmt"

func describe(v any) string {
	switch x := v.(type) {
	case nil:
		return "пусто"
	case int:
		return fmt.Sprint("число, вдвое больше: ", x*2)
	case string:
		return "строка длиной " + fmt.Sprint(len(x))
	case fmt.Stringer:
		return "умеет печатать себя: " + x.String()
	default:
		return fmt.Sprintf("другое: %T", x)
	}
}

func main() {
	fmt.Println(describe(21))
	fmt.Println(describe("go"))
	fmt.Println(describe(nil))
	fmt.Println(describe([]int{1}))
}
```

Вывод:

```text
число, вдвое больше: 42
строка длиной 2
пусто
другое: []int
```

В `case` можно указать и интерфейс: ветка сработает для любого типа с нужными методами. Проверка идёт сверху вниз, как в обычном `switch`.

Если ветки перечисляют ваши собственные типы, подумайте, не лучше ли дать им общий метод и обойтись интерфейсом.
