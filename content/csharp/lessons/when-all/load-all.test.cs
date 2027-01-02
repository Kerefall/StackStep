await Check.Test("сумма", async () => Check.Equal(6, await Loader.SumAsync(["а", "бб", "ввв"], s => Task.FromResult(s.Length))));
await Check.Test("одновременно", async () =>
{
    int active = 0;
    int peak = 0;
    async Task<int> Load(string s)
    {
        active++;
        peak = Math.Max(peak, active);
        await Task.Yield();
        await Task.Delay(5);
        active--;
        return 1;
    }
    Check.Equal(3, await Loader.SumAsync(["а", "б", "в"], Load));
    Check.Equal(3, peak);
});
await Check.Test("пустой список", async () => Check.Equal(0, await Loader.SumAsync([], s => Task.FromResult(1))));
