В Go нет наследования классов. Вместо него один тип включают в другой. Если у поля указать только тип, без имени, его поля и методы станут доступны напрямую:

```go
package main

import "fmt"

type Engine struct{ Power int }

func (e Engine) Start() string {
	return fmt.Sprintf("мотор %d л. с. запущен", e.Power)
}

type Car struct {
	Engine
	Model string
}

func main() {
	c := Car{Engine: Engine{Power: 90}, Model: "Гранта"}
	fmt.Println(c.Power, c.Engine.Power)
	fmt.Println(c.Start())
}
```

Вывод:

```text
90 90
мотор 90 л. с. запущен
```

`c.Start()` — сокращение для `c.Engine.Start()`. Говорят, что метод **продвинут** наружу.

Это не наследование. Машина *содержит* мотор, а не *является* им: передать `Car` в функцию, которая ждёт `Engine`, нельзя. И метод `Start` ничего не знает о машине, его получатель — только `Engine`.

Если у `Car` появится свой метод `Start`, вызов `c.Start()` выберет его, а внутренний останется доступен как `c.Engine.Start()`.
