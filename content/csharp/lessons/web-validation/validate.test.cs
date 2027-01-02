var now = new DateTime(2027, 3, 1, 9, 0, 0);
DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

string Fields(string? client, string? room, DateTime start, int minutes) =>
    string.Join(",", BookingValidator.Validate(new(client, room, start, minutes), now).Select(e => e.Field).Order());

await Check.Test("Правильная заявка", () => Check.Equal("", Fields("Аня", "Швейная", At(12), 60)));
await Check.Test("Имя: null, пусто, пробелы", () =>
{
    foreach (var name in new[] { null, "", "   " }) Check.Equal("client", Fields(name, "Швейная", At(12), 60));
});
await Check.Test("Имя: граница 50 символов", () =>
{
    Check.Equal("", Fields(new string('a', 50), "Швейная", At(12), 60));
    Check.Equal("", Fields("  " + new string('a', 50) + "  ", "Швейная", At(12), 60));
    Check.Equal("client", Fields(new string('a', 51), "Швейная", At(12), 60));
});
await Check.Test("Неизвестная мастерская", () => Check.Equal("room", Fields("Аня", "Кузница", At(12), 60)));
await Check.Test("Длительность: границы", () =>
{
    Check.Equal("", Fields("Аня", "Швейная", At(12), 30));
    Check.Equal("", Fields("Аня", "Швейная", At(12), 180));
    foreach (var m in new[] { -30, 0, 15, 45, 210 }) Check.Equal("minutes", Fields("Аня", "Швейная", At(12), m));
});
await Check.Test("Время в прошлом и ровно сейчас", () =>
{
    Check.Equal("start", Fields("Аня", "Швейная", now, 60));
    Check.Equal("start", Fields("Аня", "Швейная", now.AddDays(-1).AddHours(3), 60));
});
await Check.Test("Часы работы", () =>
{
    Check.Equal("", Fields("Аня", "Швейная", At(10), 60));
    Check.Equal("", Fields("Аня", "Швейная", At(20), 60));
    Check.Equal("start", Fields("Аня", "Швейная", At(9, 30), 60));
    Check.Equal("start", Fields("Аня", "Швейная", At(20, 30), 60));
    Check.Equal("start", Fields("Аня", "Швейная", At(23), 120));
});
await Check.Test("Все ошибки сразу", () => Check.Equal("client,minutes,room,start", Fields(" ", null, now.AddDays(-1), 10)));
