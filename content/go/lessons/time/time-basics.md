В пакете `time` два главных типа: `time.Time` — момент времени, `time.Duration` — промежуток.

```go
package main

import (
	"fmt"
	"time"
)

func main() {
	start := time.Date(2025, time.March, 30, 22, 15, 0, 0, time.UTC)
	end := start.Add(90 * time.Minute)
	fmt.Println(end.Format("02.01.2006 15:04"))
	fmt.Println(end.Sub(start), end.After(start))

	d, err := time.Parse("2006-01-02", "2025-02-28")
	fmt.Println(d.AddDate(0, 0, 1).Format(time.DateOnly), err)
	fmt.Println(d.Weekday())
}
```

Вывод:

```text
30.03.2025 23:45
1h30m0s true
2025-03-01 <nil>
Friday
```

Шаблон формата — не буквы вроде `YYYY`, а **образец даты**: 2 января 2006 года, 15:04:05. Запишите этот момент в нужном виде, и Go поймёт, где день, а где месяц.

Текущее время даёт `time.Now()`, прошедшее с момента — `time.Since(start)`. Пауза — `time.Sleep(200 * time.Millisecond)`.

Числовая переменная с `time.Second` сама не умножится: нужно `time.Duration(n) * time.Second`. Моменты сравнивайте методом `Equal`, а не `==`: одно и то же время в разных поясах — разные значения.
