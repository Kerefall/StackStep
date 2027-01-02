Пользователь закрыл страницу, а сервер продолжает считать для неё отчёт. Остановить горутину снаружи нельзя, можно только попросить. Для этого есть пакет `context`:

```go
package main

import (
	"context"
	"fmt"
)

func numbers(ctx context.Context) <-chan int {
	ch := make(chan int)
	go func() {
		defer close(ch)
		for i := 1; ; i++ {
			select {
			case ch <- i:
			case <-ctx.Done():
				return
			}
		}
	}()
	return ch
}

func main() {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	for n := range numbers(ctx) {
		fmt.Print(n, " ")
		if n == 4 {
			break
		}
	}
	cancel()
	fmt.Println(ctx.Err())
}
```

Вывод:

```text
1 2 3 4 context canceled
```

`ctx.Done()` — канал, который закрывается при отмене. Горутина проверяет его в `select` и выходит. Без этой ветки бесконечный генератор навсегда остался бы ждать получателя.

Соглашения: контекст передают **первым параметром** с именем `ctx`, в структурах не хранят, вместо `nil` используют `context.Background()`. Функцию `cancel` вызывают всегда, обычно через `defer`; повторный вызов безопасен.
