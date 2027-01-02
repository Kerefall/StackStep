У автора есть книги: `public List<Book> Books { get; set; } = [];`. При чтении авторов EF Core книги **не загрузит**, пока вы не попросите.

**Жадная** (eager) загрузка — сразу, вместе с основным запросом:

```csharp
var authors = await db.Authors.Include(a => a.Books).ToListAsync();
```

**Явная** (explicit) — позже, отдельной командой:

```csharp
await db.Entry(author).Collection(a => a.Books).LoadAsync();
```

**Ленивая** (lazy) — сама, при первом обращении к `author.Books`. Её включают отдельно: пакет `Microsoft.EntityFrameworkCore.Proxies`, вызов `UseLazyLoadingProxies()` и слово `virtual` у свойства.

Чаще всего лучше четвёртый путь: выбрать через `Select` только нужные поля:

```csharp
var rows = await db.Authors
    .Select(a => new { a.Name, Count = a.Books.Count })
    .ToListAsync();
```

Здесь и запрос один, и лишние столбцы не передаются.
