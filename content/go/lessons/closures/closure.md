Анонимная функция видит переменные, объявленные вокруг неё, и продолжает ими пользоваться, даже когда внешняя функция завершилась. Функция вместе с захваченными переменными называется **замыканием**:

```go
package main

import "fmt"

func newCounter() func() int {
	count := 0
	return func() int {
		count++
		return count
	}
}

func main() {
	entrance := newCounter()
	exit := newCounter()
	fmt.Println(entrance(), entrance(), entrance())
	fmt.Println(exit())
}
```

Вывод:

```text
1 2 3
1
```

Каждый вызов `newCounter` создаёт новую переменную `count`, поэтому счётчики независимы. Снаружи до `count` не добраться: изменить её можно только через возвращённую функцию.

Захватывается сама **переменная**, а не её значение в момент создания:

```go
package main

import "fmt"

func main() {
	rate := 90
	convert := func(usd int) int { return usd * rate }
	rate = 100
	fmt.Println(convert(2))
}
```

Вывод:

```text
200
```
