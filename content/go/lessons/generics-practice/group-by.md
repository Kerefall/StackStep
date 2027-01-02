Напишите две обобщённые функции.

`groupBy[T any, K comparable](items []T, key func(T) K) map[K][]T` раскладывает элементы по группам, порядок внутри группы сохраняется.

`reduce[T, R any](items []T, start R, f func(R, T) R) R` сворачивает срез в одно значение: начинает со `start` и для каждого элемента вычисляет `f(накопленное, элемент)`.

```go
byLen := groupBy([]string{"кот", "ёж", "пёс"}, func(s string) int { return len([]rune(s)) })
// map[2:[ёж] 3:[кот пёс]]
reduce([]int{1, 2, 3}, 0, func(acc, n int) int { return acc + n }) // 6
```
