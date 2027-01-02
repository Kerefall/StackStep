Func<int[], string> sum = a => $"{a.Sum()}";
await Check.Test("без фильтров", () => Check.Equal("5", Filters.Apply(sum, [])([2, 3])));
await Check.Test("проверка пропускает", () => Check.Equal("5", Filters.Apply(sum, [Filters.NonNegative])([2, 3])));
await Check.Test("проверка останавливает", () =>
{
    bool called = false;
    var h = Filters.Apply(a => { called = true; return "ok"; }, [Filters.NonNegative]);
    Check.Equal("400", h([2, -3]));
    Check.True(!called, "обработчик не должен вызываться");
});
await Check.Test("первый — внешний", () => Check.Equal("а(б(5))", Filters.Apply(sum, [(a, n) => $"а({n(a)})", (a, n) => $"б({n(a)})"])([5])));
