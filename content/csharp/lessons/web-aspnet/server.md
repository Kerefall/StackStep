Этот урок выполняется **на вашем компьютере** с установленным .NET SDK. Браузер не может запустить ASP.NET Core, поэтому результат здесь автоматически не проверяется.

```text
dotnet new web -o StudioBooking
cd StudioBooking
```

Перенесите классы из прошлого урока в файл `Booking.cs`, строка `using System.Text.Json;` остаётся сверху. `QueryString` и `BookingRouter` не нужны: маршруты разбирает ASP.NET Core. Всё содержимое `Program.cs` замените на это:

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSingleton<IBookingStore, InMemoryBookingStore>();
builder.Services.AddSingleton<BookingService>();
builder.Services.AddSingleton<BookingApi>();

var app = builder.Build();
var gate = new object();

IResult Run(Func<ApiResult> action)
{
    ApiResult r;
    lock (gate) r = action();
    return r.Body == ""
        ? Results.StatusCode(r.Status)
        : Results.Content(r.Body, "application/json", statusCode: r.Status);
}

app.MapPost("/bookings", async (HttpRequest request, BookingApi api) =>
{
    using var reader = new StreamReader(request.Body);
    var body = await reader.ReadToEndAsync();
    return Run(() => api.Post(body, DateTime.Now));
});

app.MapGet("/bookings", (BookingApi api, string? room, DateOnly? day, int? page, int? size) =>
    Run(() => api.List(room, day, page ?? 1, size ?? 10)));

app.MapGet("/bookings/{id:int}", (int id, BookingApi api) => Run(() => api.Get(id)));

app.MapDelete("/bookings/{id:int}", (int id, BookingApi api) => Run(() => api.Delete(id)));

app.Run();
```

Запустите `dotnet run` и отправьте запрос на адрес, который появится в консоли. `lock` нужен потому, что запросы обрабатываются параллельно: без него двое могут одновременно увидеть свободное время и оба записаться. Логику `BookingApi` вы не меняли.
