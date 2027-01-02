Иногда нужны документы, но не хочется обслуживать ещё одну базу.

**LiteDB** — документная база в виде библиотеки: сервера нет, данные лежат в одном файле. Это «SQLite для документов»:

```csharp
using var db = new LiteDatabase("notes.db");
var notes = db.GetCollection<Note>("notes");
notes.Insert(new Note { Text = "купить чай" });
var found = notes.Find(n => n.Text.StartsWith("купить"));
```

Она подходит настольным программам и прототипам. Лицензия MIT. Последняя стабильная версия, пятая, вышла в 2024 году, шестая пока в предварительных сборках.

**Marten** превращает PostgreSQL в документную базу: объекты хранятся в столбцах JSON, а транзакции остаются настоящими:

```csharp
builder.Services.AddMarten(o => o.Connection(connectionString));

app.MapPost("/notes", async (Note note, IDocumentSession session) =>
{
    session.Store(note);
    await session.SaveChangesAsync();
});
```

Вторая сильная сторона Marten — **хранение событий**: записывается не остаток счёта, а каждая операция, и состояние восстанавливается по ним. Лицензия тоже MIT, проект активно развивается.

Если PostgreSQL у вас уже есть, Marten избавит от отдельной MongoDB.
