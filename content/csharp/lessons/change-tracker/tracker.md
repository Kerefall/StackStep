Чтобы изменить строку, вы меняете объект и вызываете `SaveChangesAsync`:

```csharp
var book = await db.Books.FindAsync(1);
book!.Price = 450;

Console.WriteLine(db.Entry(book).State);        // Modified
Console.WriteLine(db.ChangeTracker.DebugView.ShortView);

await db.SaveChangesAsync();                     // UPDATE только столбца Price
```

Контекст хранит снимок исходных значений и при сохранении сравнивает с ним. Этим занимается **Change Tracker**. У каждой сущности есть состояние:

- `Unchanged` — загружена и не менялась;
- `Added` — будет `INSERT`;
- `Modified` — будет `UPDATE`;
- `Deleted` — будет `DELETE`;
- `Detached` — контекст о ней не знает.

Все изменения уходят одной транзакцией.

Если данные нужны только для показа, отключите слежение: `db.Books.AsNoTracking()`. Снимки не создаются, и память экономится.

Для массовых правок объекты загружать не нужно: `ExecuteUpdateAsync` и `ExecuteDeleteAsync` выполняют команду прямо в базе. Но Change Tracker о них не узнает.
