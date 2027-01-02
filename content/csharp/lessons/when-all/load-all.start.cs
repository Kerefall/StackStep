public static class Loader
{
    public static async Task<int> SumAsync(List<string> names, Func<string, Task<int>> load)
    {
        int sum = 0;
        foreach (string name in names)
        {
            sum += await load(name);
        }
        return sum;
    }
}
