Если серверов три, кэш в памяти у каждого свой. Общий кэш выносят в отдельную программу, и все серверы обращаются к ней по сети.

**Redis** — хранилище «ключ — значение» в памяти. Умеет не только строки, но и списки, множества, счётчики, подписки. С восьмой версии доступен под AGPLv3 или двумя собственными лицензиями Redis; открытое ответвление под BSD называется **Valkey** и понимает те же команды.

**Memcached** проще: только строки по ключу, без сохранения на диск. Лицензия BSD. Для .NET есть `EnyimMemcachedCore`.

Код может не знать, что внутри, для этого есть интерфейс `IDistributedCache`:

```csharp
builder.Services.AddStackExchangeRedisCache(o => o.Configuration = "localhost:6379");

app.MapGet("/rate", async (IDistributedCache cache) =>
{
    var rate = await cache.GetStringAsync("rate");
    if (rate is null)
    {
        rate = await LoadRateAsync();
        await cache.SetStringAsync("rate", rate, new DistributedCacheEntryOptions
        { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5) });
    }
    return rate;
});
```

Для нового проекта обычно берут Redis или Valkey. Memcached уместен, когда он уже есть или нужен только простой кэш.

Общий кэш медленнее памяти и может стать недоступным. Продумайте, что сервис сделает в этом случае: обычно идёт прямо в базу.
