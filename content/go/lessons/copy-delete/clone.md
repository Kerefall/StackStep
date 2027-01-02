Чтобы менять срез, не задевая оригинал, его копируют. Короче всего это делает `slices.Clone`, а встроенная функция `copy` переносит элементы в уже готовый срез:

```go
package main

import (
	"fmt"
	"slices"
)

func main() {
	original := []int{3, 1, 2}
	a := slices.Clone(original)
	b := make([]int, len(original))
	n := copy(b, original)
	a[0], b[0] = 10, 20
	fmt.Println(original, a, b, n)
	fmt.Println(slices.Equal(original, []int{3, 1, 2}))

	a = slices.Delete(a, 1, 2)
	fmt.Println(a)
}
```

Вывод:

```text
[3 1 2] [10 1 2] [20 1 2] 3
true
[10 2]
```

`copy` переносит столько элементов, сколько помещается в **длину** приёмника. В срез `make([]int, 0, 3)` не скопируется ничего.

`slices.Delete(s, i, j)` удаляет элементы с `i` по `j-1`. Он сдвигает хвост в том же массиве, поэтому исходную переменную заменяют результатом.

Сравнить содержимое двух срезов позволяет `slices.Equal`. Оператор `==` для срезов разрешён только с `nil`.
