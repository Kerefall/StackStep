`select` похож на `switch`, но ветки — операции с каналами. Он ждёт, пока хотя бы одна станет возможной, и выполняет её:

```go
package main

import (
	"fmt"
	"time"
)

func answer(text string, after time.Duration) <-chan string {
	ch := make(chan string, 1)
	go func() {
		time.Sleep(after)
		ch <- text
	}()
	return ch
}

func main() {
	slow := answer("медленный", 300*time.Millisecond)
	fast := answer("быстрый", 10*time.Millisecond)

	select {
	case s := <-slow:
		fmt.Println(s)
	case s := <-fast:
		fmt.Println(s)
	}

	select {
	case s := <-slow:
		fmt.Println(s)
	case <-time.After(20 * time.Millisecond):
		fmt.Println("не дождались")
	}
}
```

Вывод:

```text
быстрый
не дождались
```

`time.After` возвращает канал, в который через заданное время придёт значение. Так делают тайм-аут.

Если готовы сразу несколько веток, выбирается случайная. С веткой `default` ожидания нет: когда ни один канал не готов, выполняется она.

Буфер в `answer` не случаен. Медленный ответ никто не прочитает, и без буфера горутина застряла бы на отправке навсегда. Это называется **утечкой горутины**.
