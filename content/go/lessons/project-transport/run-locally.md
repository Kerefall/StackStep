Осталось подключить настоящий HTTP. Создайте модуль, перенесите свои решения в пакеты и напишите тонкий обработчик, который передаёт запрос в `handle`:

```go
func serve(l Links) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<16))
		if err != nil {
			http.Error(w, "слишком большой запрос", http.StatusRequestEntityTooLarge)
			return
		}
		res := handle(l, r.Method, r.URL.Path, string(body))
		if res.Location != "" {
			w.Header().Set("Location", res.Location)
		}
		if res.Body != "" {
			w.Header().Set("Content-Type", "application/json")
		}
		w.WriteHeader(res.Status)
		io.WriteString(w, res.Body)
	}
}
```

Не забудьте: сервис из шага 3 хранит `known` без замка. За настоящим сервером ему нужен мьютекс, проверьте себя через `go test -race`.

Что добавить дальше: адрес `/links/{code}/stats`, хранение в PostgreSQL через pgx, журнал на `slog`, аккуратную остановку, ограничение числа запросов. Каждое улучшение меняет один слой, и это лучшая проверка, что проект разделён удачно.
