Сообщение «не найдено» без контекста мало помогает: что искали? По пути наверх ошибку дополняют. Глагол `%w` в `fmt.Errorf` сохраняет исходную ошибку внутри новой:

```go
package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("не найдено")

func find(id int) error {
	return ErrNotFound
}

func loadUser(id int) error {
	if err := find(id); err != nil {
		return fmt.Errorf("пользователь %d: %w", id, err)
	}
	return nil
}

func main() {
	err := loadUser(7)
	fmt.Println(err)
	fmt.Println(err == ErrNotFound, errors.Is(err, ErrNotFound))
	fmt.Println(errors.Unwrap(err) == ErrNotFound)
}
```

Вывод:

```text
пользователь 7: не найдено
false true
true
```

Обычное сравнение не сработало: снаружи новая ошибка. `errors.Is` разворачивает обёртки одну за другой и находит метку.

С глаголом `%v` текст был бы тем же, но связь с исходной ошибкой пропала бы. `%w` — часть обещания вашей функции: на вложенную ошибку начнут опираться.
