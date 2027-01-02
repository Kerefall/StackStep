await Check.Test("порядок", () => Check.Equal("1,2,3", string.Join(",", Report.Sorted([3, 1, 2]))));
await Check.Test("исходный не тронут", () =>
{
    List<int> source = [3, 1, 2];
    Report.Sorted(source);
    Check.Equal("3,1,2", string.Join(",", source));
});
await Check.Test("пустой", () => Check.Equal(0, Report.Sorted([]).Count));
