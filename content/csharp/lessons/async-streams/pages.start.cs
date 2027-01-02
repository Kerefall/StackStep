public static class Api
{
    public static async IAsyncEnumerable<string> AllAsync(Func<int, Task<List<string>>> load)
    {
        List<string> first = await load(1);
        foreach (string item in first)
        {
            yield return item;
        }
    }
}
