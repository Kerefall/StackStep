Нулевое значение для незнакомого ключа избавляет от подготовки. Счётчик сразу увеличивают, а к отсутствующему срезу применяют `append`:

```go
package main

import "fmt"

func main() {
	votes := []string{"парк", "каток", "парк", "сквер"}

	count := make(map[string]int)
	for _, v := range votes {
		count[v]++
	}
	fmt.Println(count)

	byLetter := make(map[string][]string)
	for _, v := range votes {
		first := string([]rune(v)[0])
		byLetter[first] = append(byLetter[first], v)
	}
	fmt.Println(byLetter)

	seen := make(map[string]bool)
	for _, v := range votes {
		if seen[v] {
			fmt.Println("повтор:", v)
		}
		seen[v] = true
	}
}
```

Вывод:

```text
map[каток:1 парк:2 сквер:1]
map[к:[каток] п:[парк парк] с:[сквер]]
повтор: парк
```

Третий приём — **множество**: `map[string]bool` запоминает, что уже встречалось. Проверка `if seen[v]` читается как фраза, ведь для незнакомого ключа вернётся `false`.

Множество заменяет вложенный перебор. Искать каждый из 20 000 элементов в срезе такой же длины — до 400 миллионов сравнений, а с множеством хватит 40 000 обращений.
