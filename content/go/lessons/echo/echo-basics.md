Echo близок к Gin, но его обработчик **возвращает `error`**. Забыть `return` после ответа труднее, а ошибки всех обработчиков оформляются в одном месте. Установка у себя: `go get github.com/labstack/echo/v5`.

```go
package main

import (
	"log"
	"net/http"

	"github.com/labstack/echo/v5"
	"github.com/labstack/echo/v5/middleware"
)

func main() {
	e := echo.New()
	e.Use(middleware.RequestLogger())
	e.Use(middleware.Recover())

	e.GET("/books/:id", func(c *echo.Context) error {
		id := c.Param("id")
		if id == "0" {
			return echo.NewHTTPError(http.StatusNotFound, "книга не найдена")
		}
		return c.JSON(http.StatusOK, map[string]string{"id": id})
	})

	if err := e.Start(":8080"); err != nil {
		log.Fatal(err)
	}
}
```

Слои подключают явно через `Use`: журнал и перехват паники сами не включатся.

Внимание к версиям. В пятой `echo.Context` — структура, и пишут `*echo.Context`. В четвёртой это был интерфейс, там встретите `c echo.Context` без звёздочки. Примеры из старых статей с `v5` не соберутся.

Когда выбирать: нравится стиль с возвратом ошибок и нужен компактный набор готовых слоёв. По возможностям и скорости различия с Gin для большинства сервисов не важны, решает удобство команды.
