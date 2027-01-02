Fiber похож на Express из мира JavaScript. Главное отличие глубже: он работает не на `net/http`, а на библиотеке `fasthttp`, которая переиспользует память между запросами. Третьей версии нужен свежий Go: для 3.8 это 1.26 или новее. У себя: `go get github.com/gofiber/fiber/v3`.

```go
package main

import (
	"log"

	"github.com/gofiber/fiber/v3"
)

func main() {
	app := fiber.New()

	app.Get("/books/:id", func(c fiber.Ctx) error {
		return c.JSON(fiber.Map{"id": c.Params("id")})
	})
	app.Post("/books", func(c fiber.Ctx) error {
		var in struct {
			Title string `json:"title"`
		}
		if err := c.Bind().Body(&in); err != nil {
			return fiber.NewError(fiber.StatusBadRequest, "неверные данные")
		}
		return c.Status(fiber.StatusCreated).JSON(in)
	})

	log.Fatal(app.Listen(":3000"))
}
```

Цена скорости — ловушка с памятью. Строки из `c.Params` и других методов действительны **только внутри обработчика**. Сохранили в отображение или передали в горутину — позже там окажутся данные чужого запроса. Такие значения копируют: `strings.Clone(id)`.

Библиотеки для `net/http` подходят не все и порой требуют переходников.

Когда выбирать: измерения показали, что узкое место именно в обработке HTTP, или команде близок стиль Express. Обычно сервис ждёт базу данных, и смена фреймворка его не ускорит.
