В базе — таблицы, в программе — объекты. **ORM** (объектно-реляционное отображение) переводит одно в другое. Главная ORM в .NET — **Entity Framework Core**.

```csharp
public class Book
{
    public int Id { get; set; }
    public required string Title { get; set; }
    public int Price { get; set; }
}

public class ShopDb(DbContextOptions<ShopDb> options) : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
}
```

Класс `Book` — строка таблицы, `DbSet<Book>` — таблица, `DbContext` — сеанс работы с базой. Свойство `Id` становится первичным ключом само, по имени.

```csharp
builder.Services.AddDbContext<ShopDb>(o => o.UseSqlite("Data Source=shop.db"));

app.MapGet("/cheap", (ShopDb db) =>
    db.Books.Where(b => b.Price < 500).OrderBy(b => b.Title).ToListAsync());
```

Запрос LINQ превратится в SQL: `SELECT ... WHERE price < 500 ORDER BY title`. Он уйдёт в базу только при вызове `ToListAsync`.

`AddDbContext` регистрирует контекст как Scoped: один на запрос. Одновременно пользоваться одним контекстом из нескольких задач нельзя.
