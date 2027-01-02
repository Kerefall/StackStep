`ILogger` — это общий интерфейс. Встроенные средства пишут в консоль, но не умеют, например, вести файл. Это добавляют библиотеки, а код с `ILogger` остаётся прежним.

**Serilog** построен вокруг структурированных записей. Получатели называются sink:

```csharp
using Serilog;

builder.Services.AddSerilog(c => c
    .MinimumLevel.Information()
    .Enrich.FromLogContext()
    .WriteTo.Console()
    .WriteTo.File("logs/app-.log", rollingInterval: RollingInterval.Day));

app.UseSerilogRequestLogging(); // одна строка на запрос
```

**NLog** старше, его правила обычно описывают в файле `nlog.config`: какие записи куда направить. Изменить их можно без остановки сервера.

```csharp
builder.Logging.ClearProviders();
builder.Host.UseNLog();
```

Обе библиотеки открытые (Apache 2.0 и BSD) и живые. Для нового проекта чаще берут Serilog: у него больше готовых получателей. NLog хорош, когда важна гибкая маршрутизация или он уже используется.

В контейнерах писать в файл обычно не нужно: выводите в консоль, а записи соберёт среда. Для нескольких сервисов смотрите в сторону OpenTelemetry, открытого стандарта для журналов, метрик и трассировок.
