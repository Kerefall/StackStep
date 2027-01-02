await Check.Test("создание", () =>
{
    var s = new NoteService();
    var (status, note) = s.Create("купить чай");
    Check.Equal(201, status);
    Check.Equal(new Note(1, "купить чай"), note!);
    Check.Equal("купить чай", s.Get(1)?.Text ?? "нет");
});
await Check.Test("пустой текст", () => Check.Equal(400, new NoteService().Create("  ").Status));
await Check.Test("изменение", () =>
{
    var s = new NoteService();
    s.Create("а");
    Check.Equal(200, s.Update(1, "б"));
    Check.Equal("б", s.Get(1)?.Text ?? "нет");
    Check.Equal(404, s.Update(9, "б"));
    Check.Equal(400, s.Update(1, ""));
});
await Check.Test("удаление", () =>
{
    var s = new NoteService();
    s.Create("а");
    Check.Equal(204, s.Delete(1));
    Check.Equal(404, s.Delete(1));
});
await Check.Test("номера не повторяются", () =>
{
    var s = new NoteService();
    s.Create("а");
    s.Delete(1);
    Check.Equal(2, s.Create("б").Note?.Id ?? 0);
});
