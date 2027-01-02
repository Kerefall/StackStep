DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

Booking B(DateTime start, int minutes, string room = "Швейная") => new(0, "x", room, start, minutes);
void Both(bool expected, Booking a, Booking b)
{
    Check.Equal(expected, Schedule.Overlaps(a, b), "Overlaps(a, b)");
    Check.Equal(expected, Schedule.Overlaps(b, a), "Overlaps(b, a)");
}

await Check.Test("Частичное наложение", () => Both(true, B(At(12), 60), B(At(12, 30), 60)));
await Check.Test("Одна внутри другой", () => Both(true, B(At(12), 180), B(At(13), 30)));
await Check.Test("Полное совпадение", () => Both(true, B(At(12), 60), B(At(12), 60)));
await Check.Test("Встык можно", () => Both(false, B(At(12), 60), B(At(13), 60)));
await Check.Test("Далеко друг от друга", () => Both(false, B(At(10), 60), B(At(15), 60)));
await Check.Test("Разные мастерские", () => Both(false, B(At(12), 60), B(At(12), 60, "Столярная")));
