Запрос идёт через цепочку звеньев, **middleware**. Каждое может поработать до следующего, после него или закончить обработку само:

```csharp
var app = WebApplication.CreateBuilder(args).Build();

app.Use(async (context, next) =>
{
    Console.WriteLine($"-> {context.Request.Path}");
    await next(context);                 // передать дальше
    Console.WriteLine($"<- {context.Response.StatusCode}");
});

app.MapGet("/", () => "ok");
app.Run();
```

Запрос проходит звенья сверху вниз, а ответ возвращается снизу вверх.

**Порядок строк важен.** Типичный:

1. `UseExceptionHandler` — первым, чтобы ловить ошибки всех остальных;
2. `UseHttpsRedirection`, `MapStaticAssets` для файлов;
3. `UseAuthentication` — выяснить, кто пришёл;
4. `UseAuthorization` — можно ли ему;
5. обработчики маршрутов.

Если поставить проверку прав раньше проверки личности, сервер ещё не знает пользователя и откажет всем.

Если звено не вызвало `next`, остальные не выполнятся. Так делают, например, ограничители числа запросов.
