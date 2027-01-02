Модульный тест проверяет один класс. Но маршруты, настройки и запросы к базе тоже ломаются. Это ловит **интеграционный тест**.

`WebApplicationFactory` из пакета `Microsoft.AspNetCore.Mvc.Testing` запускает ваше приложение в памяти, без настоящего порта:

```csharp
using var factory = new WebApplicationFactory<Program>();
var client = factory.CreateClient();

var response = await client.GetAsync("/books/1");

Assert.Equal(HttpStatusCode.OK, response.StatusCode);
```

Запрос проходит весь конвейер: middleware, маршруты, ваши сервисы. Отдельные сервисы можно заменить подменами через `WithWebHostBuilder` и `ConfigureTestServices`. Так отключают, например, отправку писем.
