Главная страница показывает десять популярных товаров. Запрос к базе тяжёлый, а список меняется раз в час. **Кэш** хранит готовый ответ и отдаёт его сразу. Самый простой вариант — память самого сервера:

```csharp
using Microsoft.Extensions.Caching.Memory;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache();
var app = builder.Build();

app.MapGet("/popular", async (IMemoryCache cache) =>
    await cache.GetOrCreateAsync("popular", async entry =>
    {
        entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
        await Task.Delay(500); // здесь был бы запрос к базе
        return new[] { "чай", "мёд" };
    }));

app.Run();
```

Срок бывает **абсолютным** (ровно 10 минут) и **скользящим** (10 минут после последнего обращения). Один скользящий срок опасен: популярные данные могут не обновиться никогда.

Самое трудное — вовремя убрать устаревшее. После изменения товара удаляйте запись: `cache.Remove("popular")`.

Не кэшируйте чужие личные данные под общим ключом: следующий посетитель увидит их. Добавляйте номер пользователя в ключ.

Когда серверов несколько, у каждого своя память, и ответы могут различаться.
