DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

await Check.Test("Окончание через час", () => Check.Equal(At(13), new Booking(1, "Аня", "Швейная", At(12), 60).End));
await Check.Test("Окончание через полтора часа", () => Check.Equal(At(13, 30), new Booking(1, "Аня", "Швейная", At(12), 90).End));
await Check.Test("Все мастерские известны", () =>
{
    foreach (var room in new[] { "Гончарная", "Столярная", "Швейная" }) Check.True(Studio.HasRoom(room), room);
});
await Check.Test("Чужие названия не подходят", () =>
{
    foreach (var room in new[] { "Кузница", "гончарная", "", " Швейная" }) Check.True(!Studio.HasRoom(room), $"«{room}» не мастерская");
});
await Check.Test("null не мастерская", () => Check.True(!Studio.HasRoom(null), "для null нужен false"));
