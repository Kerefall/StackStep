Параметр типа можно дать и структуре. Так делают контейнеры, которым всё равно, что хранить:

```go
package main

import "fmt"

type Queue[T any] struct {
	items []T
}

func (q *Queue[T]) Push(v T) {
	q.items = append(q.items, v)
}

func (q *Queue[T]) Pop() (T, bool) {
	var zero T
	if len(q.items) == 0 {
		return zero, false
	}
	v := q.items[0]
	q.items = q.items[1:]
	return v, true
}

func main() {
	var q Queue[string]
	q.Push("первый")
	q.Push("второй")
	v, ok := q.Pop()
	fmt.Println(v, ok)
}
```

Вывод:

```text
первый true
```

`Queue[string]` и `Queue[int]` — разные типы. У получателя пишут `Queue[T]`, а ограничение повторять не нужно. Собственные дополнительные параметры типа методам разрешили только в Go 1.27. Здесь, в более старой версии, для этого пишут обычную функцию.

Интерфейсы тоже бывают обобщёнными: `type Store[T any] interface { Get(id int) (T, error) }`. Хранилище пользователей реализует `Store[User]`, хранилище заказов — `Store[Order]`.
