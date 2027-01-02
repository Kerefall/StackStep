public static class Resilient
{
    public static async Task<string> GetAsync(Func<Task<string>> main, Func<Task<string>> backup)
    {
        return await main();
    }
}
