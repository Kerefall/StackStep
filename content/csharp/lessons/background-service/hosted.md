Письмо о заказе не должно задерживать ответ покупателю, а старые файлы нужно чистить, даже если на сайте никого нет. Для такого есть **BackgroundService**, встроенная фоновая служба:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHostedService<Cleaner>();
var app = builder.Build();
app.Run();

class Cleaner(ILogger<Cleaner> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(10));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                log.LogInformation("Чистим временные файлы");
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Чистка не удалась");
            }
        }
    }
}
```

Три правила:

- ловите исключения внутри цикла: по умолчанию необработанная ошибка в службе останавливает всё приложение;
- служба — Singleton, поэтому Scoped-сервисы берите через `IServiceScopeFactory`;
- следите за `stoppingToken`, чтобы сервер останавливался вовремя.

Для передачи дел из запроса в службу подходит `Channel<T>`: обработчик кладёт задание, служба забирает.

Но всё это живёт в памяти. Перезапуск сервера — и очередь потеряна.
