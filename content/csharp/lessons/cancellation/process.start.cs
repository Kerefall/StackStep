public static class Worker
{
    public static async Task<int> RunAsync(List<string> items, Func<string, Task> handle, CancellationToken token)
    {
        int done = 0;
        foreach (string item in items)
        {
            await handle(item);
        }
        return done;
    }
}
