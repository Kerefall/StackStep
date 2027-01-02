`context.WithTimeout` отменяет контекст сам, когда выйдет время. `WithDeadline` делает то же к заданному моменту.

```go
package main

import (
	"context"
	"errors"
	"fmt"
	"time"
)

func query(ctx context.Context, takes time.Duration) error {
	select {
	case <-time.After(takes):
		return nil
	case <-ctx.Done():
		return fmt.Errorf("запрос: %w", ctx.Err())
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Millisecond)
	defer cancel()

	fmt.Println(query(ctx, time.Millisecond))
	err := query(ctx, time.Second)
	fmt.Println(err)
	fmt.Println(errors.Is(err, context.DeadlineExceeded))
}
```

Вывод:

```text
<nil>
запрос: context deadline exceeded
true
```

Срок общий: первый запрос израсходовал часть времени, второму досталось оставшееся. По ошибке видно причину: `DeadlineExceeded` — не уложились, `Canceled` — отменили вручную.

`defer cancel()` нужен и здесь: он освобождает таймер, если работа закончилась раньше.
