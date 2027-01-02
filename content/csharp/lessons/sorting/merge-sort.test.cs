string Show(List<int> x) => string.Join(",", x);
await Check.Test("обычный", () => Check.Equal("1,2,5,7,9", Show(Sorter.Sort([7, 2, 9, 1, 5]))));
await Check.Test("повторы", () => Check.Equal("-1,3,3,3", Show(Sorter.Sort([3, -1, 3, 3]))));
await Check.Test("пустой", () => Check.Equal("", Show(Sorter.Sort([]))));
await Check.Test("один", () => Check.Equal("4", Show(Sorter.Sort([4]))));
await Check.Test("исходный не меняется", () =>
{
    List<int> src = [2, 1];
    Sorter.Sort(src);
    Check.Equal("2,1", Show(src));
});
await Check.Test("десять тысяч", () =>
{
    var big = Enumerable.Range(0, 10_000).Select(x => (x * 7919) % 10_007).ToList();
    Check.Equal(Show(big.Order().ToList()), Show(Sorter.Sort(big)));
});
