Начиная с Go 1.22 можно повторить действие `n` раз совсем коротко:

```go
package main

import "fmt"

func main() {
	for i := range 3 {
		fmt.Print(i, " ")
	}
	fmt.Println()
}
```

Вывод:

```text
0 1 2 
```

Счёт идёт от нуля до `n-1`. Если номер итерации не нужен, пишут `for range 3 { ... }`.
