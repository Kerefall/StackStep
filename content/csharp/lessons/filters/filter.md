**Фильтр** похож на middleware, но работает ближе к цели: он знает, какой обработчик выбран и с какими аргументами.

```csharp
var app = WebApplication.CreateBuilder(args).Build();

app.MapGet("/sum", (int a, int b) => a + b)
   .AddEndpointFilter(async (context, next) =>
   {
       var a = context.GetArgument<int>(0);
       if (a < 0)
       {
           return Results.BadRequest("a не может быть отрицательным");
       }
       return await next(context);
   });

app.Run();
```

В контроллерах фильтры оформляют атрибутами. Виды идут в таком порядке: проверка прав, ресурсы, действие (до и после метода), результат. Отдельно стоит фильтр исключений.

Что выбрать? Если правило касается **всех** запросов (журнал, сжатие), нужен middleware. Если только некоторых обработчиков или их аргументов — фильтр.
