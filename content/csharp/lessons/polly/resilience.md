Сервис доставки иногда не отвечает секунду, а иногда лежит час. Ваш сайт не должен падать вместе с ним. Помогают три приёма:

- **повтор** с растущей паузой — от коротких сбоев. Повторяйте только безопасные действия: вторая попытка оплаты может списать деньги дважды;
- **тайм-аут** — чтобы не ждать бесконечно;
- **предохранитель** (circuit breaker) — после череды ошибок временно не обращаться к сервису совсем, дать ему подняться.

Всё это умеет библиотека **Polly** (лицензия BSD):

```csharp
var pipeline = new ResiliencePipelineBuilder()
    .AddRetry(new RetryStrategyOptions
    {
        MaxRetryAttempts = 3,
        Delay = TimeSpan.FromSeconds(1),
        BackoffType = DelayBackoffType.Exponential,
        UseJitter = true
    })
    .AddTimeout(TimeSpan.FromSeconds(5))
    .Build();

await pipeline.ExecuteAsync(async token => await LoadAsync(token));
```

`UseJitter` добавляет к паузе случайность, чтобы тысяча клиентов не повторила запрос в одну и ту же секунду.

Для `HttpClient` есть готовый набор на основе Polly: пакет `Microsoft.Extensions.Http.Resilience` и вызов `AddStandardResilienceHandler()`.
