List<Bill> data = [new("Чита", 100), new("Омск", 900), new("Чита", 301), new("Тула", 10), new("Тула", 20), new("Тула", 30)];
await Check.Test("средние", () =>
{
    var r = Report.AverageByCity(data);
    Check.Equal(200, r["Чита"]);
    Check.Equal(20, r["Тула"]);
});
await Check.Test("один чек не считается", () => Check.True(!Report.AverageByCity(data).ContainsKey("Омск"), "в Омске один чек"));
await Check.Test("пусто", () => Check.Equal(0, Report.AverageByCity([]).Count));
