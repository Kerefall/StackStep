`http.ServeMux` сопоставляет запрос с обработчиком. Начиная с Go 1.22 в шаблоне можно указать метод и части пути в фигурных скобках:

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /books/{id}", func(w http.ResponseWriter, r *http.Request) {
		id := r.PathValue("id")
		if id != "7" {
			http.Error(w, "нет такой книги", http.StatusNotFound)
			return
		}
		fmt.Fprintln(w, "книга", id)
	})
	return mux
}

func main() {
	for _, req := range []string{"GET /books/7", "GET /books/8", "DELETE /books/7"} {
		var method, path string
		fmt.Sscan(req, &method, &path)
		rec := httptest.NewRecorder()
		routes().ServeHTTP(rec, httptest.NewRequest(method, path, nil))
		fmt.Println(req, rec.Code)
	}
}
```

Вывод:

```text
GET /books/7 200
GET /books/8 404
DELETE /books/7 405
```

Код 405 сервер выдал сам: путь известен, но не с этим методом. Здесь запросы создал пакет `httptest`, он понадобится для тестов.

После `http.Error` обязателен `return`: функция пишет ответ, но обработчик не прерывает.

Из нескольких подходящих шаблонов побеждает более точный, порядок регистрации не важен. Шаблон со слешем на конце, `/static/`, подходит всем путям с таким началом.
