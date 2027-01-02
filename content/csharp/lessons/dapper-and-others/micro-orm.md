EF Core пишет SQL за вас. Если запрос сложный и вы хотите управлять им сами, берут **микро-ORM**. Самая известная — **Dapper**. Она лишь выполняет ваш SQL и раскладывает строки по объектам:

```csharp
using var db = new NpgsqlConnection(connectionString);
var books = await db.QueryAsync<Book>(
    "SELECT id, title, price FROM books WHERE price < @max", new { max = 500 });
await db.ExecuteAsync("DELETE FROM books WHERE id = @id", new { id = 7 });
```

Значения передаются параметрами (`@max`), инъекция невозможна. Слежения за изменениями и миграций нет.

**RepoDB** занимает место посередине: помимо своего SQL у неё есть готовые `Insert`, `Update`, `Query`, пакетные операции и кэш:

```csharp
GlobalConfiguration.Setup().UseSqlServer();
using var connection = new SqlConnection(connectionString);
var id = connection.Insert(new Book { Title = "Мы", Price = 300 });
var cheap = connection.Query<Book>(b => b.Price < 500);
```

Она открыта (Apache 2.0) и обновляется, но держится в основном на одном авторе. Учитывайте это, выбирая её надолго.
