У `http.ListenAndServe` нет ограничений по времени: клиент, который шлёт запрос по байту в минуту, займёт соединение надолго. Поэтому в рабочем сервисе создают `http.Server` сами:

```go
srv := &http.Server{
	Addr:              ":8080",
	Handler:           routes(),
	ReadHeaderTimeout: 5 * time.Second,
	ReadTimeout:       10 * time.Second,
	WriteTimeout:      30 * time.Second,
	IdleTimeout:       time.Minute,
}

ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
defer stop()

go func() {
	<-ctx.Done()
	wait, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	srv.Shutdown(wait)
}()

if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
	log.Fatal(err)
}
```

При обновлении сервиса система присылает сигнал `SIGTERM`. `Shutdown` перестаёт принимать новые соединения и ждёт, пока закончатся начатые запросы, но не дольше срока. `ListenAndServe` при этом сразу возвращает `ErrServerClosed`, поэтому в настоящем коде `main` ещё дожидается окончания `Shutdown`, например через канал.

Клиенту срок тоже нужен. У `http.DefaultClient` его нет, заведите свой: `&http.Client{Timeout: 10 * time.Second}`. И всегда закрывайте тело ответа: `defer resp.Body.Close()`.
