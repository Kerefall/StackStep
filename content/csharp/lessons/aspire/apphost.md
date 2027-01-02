Приложению нужны API, сайт, база и Redis. Запускать всё по отдельности долго. **Aspire** (раньше .NET Aspire) описывает состав приложения в коде, в проекте AppHost:

```csharp
var builder = DistributedApplication.CreateBuilder(args);

var db = builder.AddPostgres("postgres").AddDatabase("shop");
var cache = builder.AddRedis("cache");

builder.AddProject<Projects.Shop_Api>("api")
    .WithReference(db)
    .WithReference(cache);

builder.Build().Run();
```

Один запуск поднимает всё, базы — в контейнерах. Строки подключения передаются сервисам сами. В панели видны журналы, метрики и путь запроса между сервисами.

Для тестов есть пакет `Aspire.Hosting.Testing`: он поднимает весь AppHost, и тест обращается к сервисам по HTTP.

Это инструмент для разработки и выпуска, а не замена ASP.NET Core.
