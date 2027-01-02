Когда программа растёт, код делят на пакеты. Один пакет — одна папка, все файлы в ней начинаются с одинаковой строки `package` и видят имена друг друга без импорта.

```text
shop/
  go.mod          модуль example.com/shop
  main.go         package main
  price/
    price.go      package price
```

Файл `price/price.go`:

```go
package price

const vat = 20

// WithVAT возвращает цену с налогом.
func WithVAT(sum int) int {
	return sum + sum*vat/100
}
```

Файл `main.go`:

```go
package main

import (
	"fmt"

	"example.com/shop/price"
)

func main() {
	fmt.Println(price.WithVAT(100)) // 120
}
```

Путь импорта — имя модуля плюс путь к папке. В коде используют имя пакета: `price.WithVAT`.

Доступ решает **первая буква**. `WithVAT` с заглавной виден снаружи, его называют экспортированным. `vat` со строчной виден только внутри пакета. Правило одно для функций, типов, констант, полей и методов. Наружу показывайте немногое: всё скрытое можно менять, не ломая чужой код.
