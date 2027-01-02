Большинство сервисов обмениваются JSON. Обработчик проходит одни и те же шаги: прочитать, проверить, выполнить, ответить.

```go
type note struct {
	ID   int    `json:"id"`
	Text string `json:"text"`
}

func createNote(w http.ResponseWriter, r *http.Request) {
	var n note
	body := http.MaxBytesReader(w, r.Body, 1<<20)
	if err := json.NewDecoder(body).Decode(&n); err != nil {
		http.Error(w, "неверный JSON", http.StatusBadRequest)
		return
	}
	if n.Text == "" {
		http.Error(w, "пустой текст", http.StatusUnprocessableEntity)
		return
	}
	n.ID = 1 // здесь было бы сохранение

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(n)
}
```

Порядок в конце важен: сначала заголовки, потом `WriteHeader` с кодом, потом тело. Первая запись в тело без `WriteHeader` отправит код 200, и изменить его уже нельзя.

`MaxBytesReader` ограничивает размер тела, здесь — мегабайтом. Без предела один клиент может занять всю память.

Коды начиная с 400 говорят «ошибся клиент», с 500 — «сломались мы». Подробности внутренних ошибок пишите в журнал, а клиенту отдавайте общее сообщение: в тексте ошибки базы может оказаться лишнее.
