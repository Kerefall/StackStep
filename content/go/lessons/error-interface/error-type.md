Тип `error` устроен очень просто: это интерфейс с одним методом `Error() string`. Годится любое значение с таким методом.

Чаще всего хватает текста. Если в него нужно подставить данные, берут `fmt.Errorf`, он понимает те же шаблоны, что `Printf`. Когда вызвавшему коду нужны сами данные, объявляют свой тип:

```go
package main

import "fmt"

type LimitError struct {
	Limit, Got int
}

func (e *LimitError) Error() string {
	return fmt.Sprintf("получено %d при лимите %d", e.Got, e.Limit)
}

func upload(size int) error {
	if size < 0 {
		return fmt.Errorf("неверный размер: %d", size)
	}
	if size > 100 {
		return &LimitError{Limit: 100, Got: size}
	}
	return nil
}

func main() {
	fmt.Println(upload(-5))
	fmt.Println(upload(250))
	fmt.Println(upload(10))
}
```

Вывод:

```text
неверный размер: -5
получено 250 при лимите 100
<nil>
```

Хороший текст ошибки отвечает на вопрос «что именно не получилось» и содержит значение, из-за которого всё сломалось. Сравните «ошибка» и «неверный размер: -5».
