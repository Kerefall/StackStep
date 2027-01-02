public static class Loader
{
    public static async Task<int> SumAsync(List<string> names, Func<string, Task<int>> load)
    {
        int[] results = await Task.WhenAll(names.Select(load));
        return results.Sum();
    }
}
