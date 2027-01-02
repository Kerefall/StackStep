Клиенту нужно знать адреса, параметры и ответы. Отдельный документ быстро разойдётся с кодом. ASP.NET Core сам создаёт описание в формате **OpenAPI**: это файл JSON со всеми маршрутами.

```bash
dotnet add package Microsoft.AspNetCore.OpenApi
dotnet add package Scalar.AspNetCore
```

```csharp
using Scalar.AspNetCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddOpenApi();
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();              // /openapi/v1.json
    app.MapScalarApiReference();   // /scalar
}

app.MapGet("/books/{id}", (int id) => new { id })
   .WithSummary("Книга по номеру");
app.Run();
```

Файл предназначен для программ: по нему генерируют готовых клиентов. Человеку удобнее страница. **Scalar** (открытая лицензия MIT) рисует её по файлу OpenAPI и позволяет сразу отправить пробный запрос.

Раньше ту же роль играл Swagger UI из пакета Swashbuckle. Из шаблонов .NET его убрали в версии 9, но сам пакет развивается, и в проектах он встречается часто.

Примеры выше включают документацию только при разработке. Открывать ли её всем, решайте осознанно.
