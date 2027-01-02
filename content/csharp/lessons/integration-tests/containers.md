Подмена базы в памяти ведёт себя не так, как PostgreSQL. Библиотека **Testcontainers** поднимает настоящую базу в контейнере Docker и удаляет после тестов:

```csharp
await using var db = new PostgreSqlBuilder("postgres:17").Build();
await db.StartAsync();
string connection = db.GetConnectionString();
```

Запускать контейнер на каждый тест долго. Обычно он один на все тесты, а между ними базу очищают. Это делает **Respawn**: он удаляет строки из таблиц в правильном порядке, с учётом внешних ключей, а схему оставляет:

```csharp
var respawner = await Respawner.CreateAsync(openConnection,
    new RespawnerOptions { DbAdapter = DbAdapter.Postgres });
await respawner.ResetAsync(openConnection);
```
