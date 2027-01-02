Если один этап конвейера медленный, его запускают в нескольких экземплярах. Все читают из общего канала, и каждое значение достаётся кому-то одному. Это **fan-out**, раздача.

Теперь результаты лежат в нескольких каналах, и их нужно свести в один. Это **fan-in**, объединение:

```go
package main

import (
	"fmt"
	"sync"
)

func merge(ins ...<-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for _, in := range ins {
		wg.Go(func() {
			for v := range in {
				out <- v
			}
		})
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}

func from(nums ...int) <-chan int {
	ch := make(chan int, len(nums))
	for _, n := range nums {
		ch <- n
	}
	close(ch)
	return ch
}

func main() {
	sum := 0
	for v := range merge(from(1, 2), from(10), from()) {
		sum += v
	}
	fmt.Println(sum)
}
```

Вывод:

```text
13
```

На каждый вход — своя горутина. Выход закрывается один раз, когда закончились все входы.

Порядок значений из разных входов не определён. Внутри одного входа он сохраняется, потому что его читает одна горутина.
