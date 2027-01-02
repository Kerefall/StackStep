await Check.Test("маленькие", () => Check.Equal(2, Friends.CountCommon([1, 2, 3], [3, 4, 1])));
await Check.Test("нет общих", () => Check.Equal(0, Friends.CountCommon([1], [2])));
await Check.Test("пусто", () => Check.Equal(0, Friends.CountCommon([], [1, 2])));
await Check.Test("большие списки", () =>
{
    var a = Enumerable.Range(0, 200_000).ToList();
    var b = Enumerable.Range(100_000, 200_000).ToList();
    Check.Equal(100_000, Friends.CountCommon(a, b));
});
