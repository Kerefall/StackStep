List<Visit> visits =
[
    new("Тим", "йога", 60), new("Тим", "йога", 50), new("Тим", "йога", 45),
    new("Ася", "бокс", 40), new("Рем", "бокс", 30), new("Ася", "бассейн", 20)
];
await Check.Test("минуты", () =>
{
    var t = Club.TotalMinutes(visits);
    Check.Equal(155, t["Тим"]);
    Check.Equal(60, t["Ася"]);
});
await Check.Test("постоянные", () => Check.Equal("Ася,Тим", string.Join(",", Club.Regulars(visits, 2))));
await Check.Test("считаются люди, а не посещения", () => Check.Equal("бокс", Club.TopHall(visits)));
await Check.Test("равенство", () => Check.Equal("бокс", Club.TopHall([new("А", "йога", 1), new("Б", "бокс", 1)])));
await Check.Test("пусто", () => Check.True(Club.TopHall([]) == null, "ожидался null"));
