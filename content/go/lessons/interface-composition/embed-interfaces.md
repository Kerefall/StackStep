Интерфейсы тоже встраивают: новый включает все методы перечисленных. Так устроен пакет `io`, где `ReadWriter` составлен из `Reader` и `Writer`.

```go
package main

import "fmt"

type Opener interface{ Open() string }
type Closer interface{ Close() string }

type OpenCloser interface {
	Opener
	Closer
}

type Door struct{}

func (Door) Open() string  { return "открыто" }
func (Door) Close() string { return "закрыто" }

func pass(d OpenCloser) {
	fmt.Println(d.Open(), d.Close())
}

func main() {
	pass(Door{})
	var c Closer = Door{}
	fmt.Println(c.Close())
}
```

Вывод:

```text
открыто закрыто
закрыто
```

Ориентируйтесь на правило: функция просит **минимум** того, что ей нужно. Если она только закрывает, пусть принимает `Closer`. Тогда её проще использовать и проще проверить в тесте.

Ещё одно правило звучит так: принимайте интерфейсы, возвращайте конкретные типы. Вызвавший код получит все методы значения, а интерфейс при желании опишет сам.
