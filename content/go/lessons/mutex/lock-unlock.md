Мьютекс пропускает к данным одну горутину за раз. Остальные ждут у `Lock`, пока не сработает `Unlock`:

```go
package main

import (
	"fmt"
	"sync"
)

type Counter struct {
	mu sync.Mutex
	n  map[string]int
}

func (c *Counter) Inc(key string) {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.n[key]++
}

func main() {
	c := Counter{n: make(map[string]int)}
	var wg sync.WaitGroup
	for range 1000 {
		wg.Go(func() { c.Inc("клик") })
	}
	wg.Wait()
	fmt.Println(c.n["клик"])
}
```

Вывод:

```text
1000
```

Правила, которые спасают от большинства бед:

- мьютекс лежит рядом с данными, которые защищает, и не экспортируется;
- под замком **все** обращения, чтение тоже;
- `defer Unlock` сразу после `Lock`;
- получатель — указатель: копия мьютекса никого не защищает;
- под замком не ждут сеть и не вызывают чужие функции.

Мьютекс нельзя захватить дважды в одной горутине. Если метод под замком вызовет другой метод, который тоже делает `Lock`, программа зависнет.
