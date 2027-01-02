Beego даёт больше, чем маршруты: контроллеры, шаблоны страниц, собственную ORM, кеш, сессии и настройки. Похожий подход у Django в Python. У себя: `go get github.com/beego/beego/v2`.

```go
package main

import "github.com/beego/beego/v2/server/web"

type BookController struct {
	web.Controller
}

func (c *BookController) Get() {
	c.Data["json"] = map[string]string{"id": c.Ctx.Input.Param(":id")}
	c.ServeJSON()
}

func main() {
	web.Router("/books/:id", &BookController{})
	web.Run(":8080")
}
```

Здесь пригодилось встраивание: `BookController` получает всё от `web.Controller` и определяет метод с именем HTTP-метода.

Когда выбирать: вы поддерживаете существующий проект на Beego или хотите единый набор с готовой структурой. В новых сервисах его берут реже: в Go принято собирать программу из небольших независимых библиотек.
