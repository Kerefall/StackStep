Встроенной службы мало, если задания должны пережить перезапуск или идти по сложному расписанию.

**Hangfire** хранит задания в базе, сам повторяет неудачные и показывает панель в браузере:

```csharp
BackgroundJob.Enqueue<Mailer>(m => m.SendReceipt(15));
RecurringJob.AddOrUpdate<Reports>("daily", r => r.Build(), "0 9 * * *");
```

Основа открытая (LGPL), расширенный набор Pro платный. Панель обязательно закройте от посторонних.

**Quartz.NET** (Apache 2.0) силён в расписаниях: календари с праздниками, зависимые запуски, работа на нескольких серверах. Задание — класс с методом `Execute`:

```csharp
public class ReportJob : IJob
{
    public async Task Execute(IJobExecutionContext context) => await BuildReportAsync();
}
```

Сигнатуры в новых основных версиях меняются, сверяйтесь с документацией своей версии.

**Coravel** (MIT) — самый простой: расписание прямо в коде, без базы:

```csharp
app.Services.UseScheduler(s => s.Schedule<Cleanup>().DailyAtHour(3));
```

Он держит расписание в памяти и обновляется редко.

Коротко: мелкая чистка — BackgroundService или Coravel; важные задания с повтором — Hangfire; сложные расписания — Quartz.
