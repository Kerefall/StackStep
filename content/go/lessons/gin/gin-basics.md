Gin построен поверх `net/http` и сокращает рутину: разбор JSON с проверкой, ответы, группы маршрутов. Попробуйте на своём компьютере: в папке с модулем выполните `go get github.com/gin-gonic/gin`.

```go
package main

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
)

type input struct {
	Title string `json:"title" binding:"required,max=100"`
}

func main() {
	r := gin.Default()

	api := r.Group("/api")
	api.GET("/books/:id", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"id": c.Param("id")})
	})
	api.POST("/books", func(c *gin.Context) {
		var in input
		if err := c.ShouldBindJSON(&in); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "неверные данные"})
			return
		}
		c.JSON(http.StatusCreated, in)
	})

	log.Fatal(r.Run(":8080"))
}
```

`gin.Default()` сразу подключает журнал и перехват паники. `gin.H` — короткая запись для `map[string]any`. Тег `binding` описывает проверки.

Слой объявляют как `func(c *gin.Context)`, дальше он передаёт управление через `c.Next()`, а останавливает цепочку `c.Abort()`.

Когда выбирать: нужен привычный многим набор, готовые расширения и много примеров. Если маршрутов десяток, `net/http` справится без зависимости.
