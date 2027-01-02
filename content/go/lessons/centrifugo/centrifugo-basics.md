Centrifugo — не библиотека, а готовый сервер, написанный на Go. Он держит соединения с клиентами, а ваша программа лишь говорит ему: «отправь это в такой-то канал».

```text
браузеры  ⇄  Centrifugo  ←  HTTP  ←  ваш сервис
```

Клиент подключается с подписанным токеном и подписывается на канал. Сервис публикует сообщение обычным HTTP-запросом:

```go
func publish(ctx context.Context, apiKey, channel string, data any) error {
	body, err := json.Marshal(map[string]any{"channel": channel, "data": data})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, "POST",
		"http://localhost:8000/api/publish", bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", apiKey)
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("centrifugo: %s", resp.Status)
	}
	return nil
}
```

Есть и готовый клиент `gocent`. Чтобы попробовать, скачайте Centrifugo с официального сайта, выполните `centrifugo genconfig`, возьмите ключ `http_api.key` из `config.json` и запустите `centrifugo`.

Сервис при этом можно перезапускать, не обрывая соединений. Несколько узлов Centrifugo связываются через Redis или NATS.

Когда выбирать: соединений много, серверов несколько или сервис написан не только на Go. Для одного небольшого процесса хватит Melody: лишний сервер нужно настраивать и обслуживать.
