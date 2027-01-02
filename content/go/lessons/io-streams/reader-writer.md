Файл, сетевое соединение и строка в памяти — разные вещи, но читают их одинаково: через `io.Reader`. Записывают через `io.Writer`. Функции, которая принимает эти интерфейсы, всё равно, что на другом конце:

```go
package main

import (
	"bufio"
	"fmt"
	"io"
	"os"
	"strings"
)

func number(w io.Writer, r io.Reader) error {
	in := bufio.NewScanner(r)
	for n := 1; in.Scan(); n++ {
		fmt.Fprintf(w, "%d: %s\n", n, in.Text())
	}
	return in.Err()
}

func main() {
	src := strings.NewReader("мост\nпарк\n")
	err := number(os.Stdout, src)
	fmt.Println(err)
}
```

Вывод:

```text
1: мост
2: парк
<nil>
```

`strings.NewReader` превращает строку в источник, `os.Stdout` — это экран. Собрать вывод в памяти поможет `strings.Builder`: он тоже `io.Writer`.

Сканер по умолчанию не принимает строки длиннее 64 КБ. После цикла проверьте `in.Err()`: так видно, закончились данные или случилась ошибка.

Для записи большими объёмами используют `bufio.NewWriter(w)`. Он копит данные и пишет крупными порциями, но в конце обязателен `Flush()`, иначе хвост потеряется. Весь источник сразу читает `io.ReadAll`.
