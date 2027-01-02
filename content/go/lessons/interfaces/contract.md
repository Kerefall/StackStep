Функции расчёта площади всё равно, круг перед ней или прямоугольник. Ей нужно одно: чтобы у фигуры был метод `Area`. Такое требование описывает **интерфейс**:

```go
package main

import "fmt"

type Shape interface {
	Area() float64
}

type Square struct{ Side float64 }

func (s Square) Area() float64 { return s.Side * s.Side }

type Triangle struct{ Base, Height float64 }

func (t Triangle) Area() float64 { return t.Base * t.Height / 2 }

func totalArea(shapes []Shape) float64 {
	sum := 0.0
	for _, s := range shapes {
		sum += s.Area()
	}
	return sum
}

func main() {
	fmt.Println(totalArea([]Shape{Square{3}, Triangle{4, 5}}))
}
```

Вывод:

```text
19
```

Заметьте: `Square` нигде не объявляет, что он `Shape`. Достаточно иметь нужные методы, остальное проверит компилятор. Поэтому интерфейс можно придумать уже после типа, даже для типа из чужого пакета.

Интерфейсы в Go делают маленькими, часто из одного метода. Чем меньше требований, тем больше типов подойдёт. Имя для одного метода обычно оканчивается на `-er`: `Reader`, `Writer`, `Stringer`.
