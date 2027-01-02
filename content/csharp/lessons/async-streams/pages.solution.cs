public static class Api
{
    public static async IAsyncEnumerable<string> AllAsync(Func<int, Task<List<string>>> load)
    {
        for (int page = 1; ; page++)
        {
            List<string> items = await load(page);
            if (items.Count == 0)
            {
                yield break;
            }
            foreach (string item in items)
            {
                yield return item;
            }
        }
    }
}
