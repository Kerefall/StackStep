List<Student> all = [new("Рита", 9, 4.8), new("Глеб", 10, 3.9), new("Инна", 11, 4.5)];
await Check.Test("отбор и вид", () => Check.Equal("Рита (9)|Инна (11)", string.Join("|", School.Best(all))));
await Check.Test("никого", () => Check.Equal(0, School.Best([new("Глеб", 10, 3.9)]).Count));
await Check.Test("исходный список цел", () =>
{
    School.Best(all);
    Check.Equal(3, all.Count);
});
