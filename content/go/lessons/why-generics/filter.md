Напишите обобщённую функцию `filter[T any](items []T, keep func(T) bool) []T`, которая возвращает новый срез из элементов, для которых `keep` вернула `true`.

```go
filter([]int{1, 2, 3, 4}, func(n int) bool { return n%2 == 0 }) // [2 4]
```
