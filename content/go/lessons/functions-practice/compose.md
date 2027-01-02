Напишите функцию `compose(f, g func(int) int) func(int) int`. Она возвращает новую функцию, которая применяет к числу сначала `f`, а к её результату — `g`.

Затем напишите `repeat(f func(int) int, n int) func(int) int`: возвращённая функция применяет `f` ровно `n` раз подряд. При `n`, равном нулю, она возвращает число без изменений. Отрицательных `n` не будет.

Пример:

```go
inc := func(x int) int { return x + 1 }
dbl := func(x int) int { return x * 2 }

compose(inc, dbl)(5) // (5+1)*2 = 12
compose(dbl, inc)(5) // 5*2+1 = 11
repeat(dbl, 3)(5)    // 40
```
