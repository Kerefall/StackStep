Файлы в браузере недоступны, поэтому примеры этого урока запускайте у себя через `go run .`.

Небольшой файл читают и пишут целиком:

```go
data, err := os.ReadFile("notes.txt") // []byte
err = os.WriteFile("copy.txt", data, 0o644)
```

`0o644` — права доступа: владелец читает и пишет, остальные только читают.

Большой файл открывают и обрабатывают по частям:

```go
func countLines(path string) (int, error) {
	f, err := os.Open(path)
	if err != nil {
		return 0, err
	}
	defer f.Close()

	n := 0
	in := bufio.NewScanner(f)
	for in.Scan() {
		n++
	}
	return n, in.Err()
}
```

`defer f.Close()` ставят сразу после проверки ошибки, не раньше: при неудаче файла нет.

`os.Create` создаёт файл, а существующий **очищает**. Для дозаписи нужен `os.OpenFile` с флагами `os.O_APPEND|os.O_CREATE|os.O_WRONLY`. Если вы писали в файл, проверьте и ошибку `Close`: часть данных могла не сохраниться.

Отсутствие файла узнают так: `errors.Is(err, os.ErrNotExist)`. Пути собирает `filepath.Join`, он ставит нужный системе разделитель.
