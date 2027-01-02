public static class Resilient
{
    public static async Task<string> GetAsync(Func<Task<string>> main, Func<Task<string>> backup)
    {
        try
        {
            return await main();
        }
        catch (TimeoutException)
        {
            return await backup();
        }
    }
}
