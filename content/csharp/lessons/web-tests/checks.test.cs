static bool Right(Booking a, Booking b) => a.Room == b.Room && a.Start < b.End && b.Start < a.End;
void Catches(Func<Booking, Booking, bool> broken) => Check.True(OverlapChecks.Run(broken).Count > 0, "ни один случай не упал");

await Check.Test("Верная функция проходит все случаи", () => Check.Equal("", string.Join(", ", OverlapChecks.Run(Right))));
await Check.Test("Ловит: встык считается пересечением", () => Catches((a, b) => a.Room == b.Room && a.Start <= b.End && b.Start <= a.End));
await Check.Test("Ловит: мастерская не сравнивается", () => Catches((a, b) => a.Start < b.End && b.Start < a.End));
await Check.Test("Ловит: вторая запись раньше первой пропущена", () => Catches((a, b) => a.Room == b.Room && b.Start >= a.Start && b.Start < a.End));
await Check.Test("Ловит: замечает только одинаковое начало", () => Catches((a, b) => a.Room == b.Room && a.Start == b.Start));
await Check.Test("Ловит: пропущено полное совпадение", () => Catches((a, b) => a.Room == b.Room &&
    (a.Start < b.Start && b.Start < a.End || b.Start < a.Start && a.Start < b.End)));
