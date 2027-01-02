var numbers = Enumerable.Range(1, 25).ToList();
await Check.Test("вторая страница", () =>
{
    var p = Paging.Get(numbers, 2, 10);
    Check.Equal("11..20", $"{p.Items[0]}..{p.Items[^1]}");
    Check.Equal("25/3", $"{p.Total}/{p.Pages}");
});
await Check.Test("последняя неполная", () => Check.Equal(5, Paging.Get(numbers, 3, 10).Items.Count));
await Check.Test("за пределами", () => Check.Equal(0, Paging.Get(numbers, 9, 10).Items.Count));
await Check.Test("номер меньше 1", () => Check.Equal(1, Paging.Get(numbers, -4, 10).Items[0]));
await Check.Test("слишком большой размер", () => Check.Equal(100, Paging.Get(Enumerable.Range(1, 300), 1, 100000).Items.Count));
await Check.Test("нулевой размер", () => Check.Equal(1, Paging.Get(numbers, 1, 0).Items.Count));
await Check.Test("пустой список", () => Check.Equal(0, Paging.Get(new List<int>(), 1, 10).Pages));
