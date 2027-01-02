Обработчик — обычная функция, и проверить её можно без порта и браузера. `httptest.NewRequest` создаёт запрос, `httptest.NewRecorder` запоминает ответ:

```go
package main

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
)

func echo(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "нужен POST", http.StatusMethodNotAllowed)
		return
	}
	w.WriteHeader(http.StatusCreated)
	fmt.Fprint(w, r.FormValue("q"))
}

func main() {
	req := httptest.NewRequest("POST", "/echo?q=go", strings.NewReader(""))
	rec := httptest.NewRecorder()
	echo(rec, req)
	fmt.Println(rec.Code, rec.Body.String())
}
```

Вывод:

```text
201 go
```

В настоящем тесте вместо `main` стоит `TestEcho(t *testing.T)`, а печать заменяют сравнения.

Передавайте в `ServeHTTP` весь маршрутизатор, а не отдельную функцию: тогда проверятся и пути, и слои.

Второй инструмент — `httptest.NewServer(handler)`. Он запускает настоящий сервер на случайном порту, адрес лежит в `srv.URL`, закрывают его `defer srv.Close()`. Им проверяют **клиентов**: тест подставляет адрес поддельного сервера вместо настоящего и может ответить ошибкой или медленно.
