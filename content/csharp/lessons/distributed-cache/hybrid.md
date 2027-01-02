`HybridCache` из пакета `Microsoft.Extensions.Caching.Hybrid` соединяет оба подхода: сначала память сервера, затем общий кэш, и только потом источник:

```csharp
builder.Services.AddHybridCache();

app.MapGet("/books/{id}", (int id, HybridCache cache, ShopDb db) =>
    cache.GetOrCreateAsync($"book:{id}",
        async token => await db.Books.FindAsync([id], token)));
```

Он же решает неприятную проблему. Запись популярного товара устарела, и в ту же секунду пришла тысяча запросов. Все видят пустой кэш и одновременно идут в базу. Это называют **давкой** (cache stampede). `HybridCache` пропускает к источнику один запрос, остальные ждут его ответа.

Бывает кэш и для запросов EF Core целиком, **кэш второго уровня**. Первым уровнем считают сам контекст, который помнит загруженные сущности. В EF Core второго уровня нет, его добавляет пакет `EFCoreSecondLevelCacheInterceptor`:

```csharp
var top = await db.Books.OrderBy(b => b.Price).Cacheable().ToListAsync();
```

При `SaveChanges` он сам удаляет записи изменённых таблиц. Но правок в обход EF Core он не увидит.
