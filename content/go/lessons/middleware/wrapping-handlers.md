Записать запрос в журнал, проверить вход, перехватить панику — это нужно почти каждому обработчику. Копировать код незачем: пишут функцию, которая принимает обработчик и возвращает новый. Её называют **middleware**, промежуточный слой.

```go
func logging(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		next.ServeHTTP(w, r)
		slog.Info("запрос", "method", r.Method, "path", r.URL.Path, "took", time.Since(start))
	})
}

func requireToken(token string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Token") != token {
			http.Error(w, "нужен вход", http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
	})
}
```

Это знакомое замыкание, которое помнит `next`. Код до вызова `next` выполняется на пути к обработчику, код после — на обратном. Если `next` не вызвать, запрос дальше не пройдёт.

Слои вкладывают друг в друга: `logging(requireToken(t, mux))`. Внешний срабатывает первым, поэтому журнал увидит и отклонённые запросы. Поменяете местами — отказы в журнал не попадут.
