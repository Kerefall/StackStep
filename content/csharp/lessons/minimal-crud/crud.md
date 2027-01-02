Четыре основные операции называют **CRUD**: создать, прочитать, изменить, удалить. Общую часть адреса выносят в группу:

```csharp
using System.Collections.Concurrent;

var app = WebApplication.CreateBuilder(args).Build();
var notes = new ConcurrentDictionary<int, Note>();
var lastId = 0;
var api = app.MapGroup("/notes");

api.MapGet("/", () => notes.Values.OrderBy(n => n.Id));
api.MapGet("/{id:int}", (int id) =>
    notes.TryGetValue(id, out var note) ? Results.Ok(note) : Results.NotFound());

api.MapPost("/", (NoteInput input) =>
{
    var note = new Note(Interlocked.Increment(ref lastId), input.Text);
    notes[note.Id] = note;
    return Results.Created($"/notes/{note.Id}", note);
});

api.MapDelete("/{id:int}", (int id) =>
    notes.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());

app.Run();

record NoteInput(string Text);
record Note(int Id, string Text);
```

Запросы приходят одновременно, поэтому вместо обычного словаря взят `ConcurrentDictionary`, а номер увеличивает `Interlocked`.

Для входа и выхода заведены **разные типы**. В `NoteInput` нет `Id`, и клиент не сможет назначить его сам. Такие типы называют DTO, объектами для передачи данных.

Проверить удобно файлом `.http` в редакторе или командой `curl`.
