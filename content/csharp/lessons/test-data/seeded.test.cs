await Check.Test("нужное количество", () => Check.Equal(50, Data.Ages(1, 50).Count));
await Check.Test("границы", () =>
{
    var ages = Data.Ages(7, 5000);
    Check.Equal(18, ages.Min());
    Check.Equal(65, ages.Max());
});
await Check.Test("повторяемость", () => Check.True(Data.Ages(5, 20).SequenceEqual(Data.Ages(5, 20)), "одно зерно, разные списки"));
await Check.Test("разные зёрна", () => Check.True(!Data.Ages(1, 20).SequenceEqual(Data.Ages(2, 20)), "зерно не учитывается"));
