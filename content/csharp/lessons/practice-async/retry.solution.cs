public static class Retry
{
    public static async Task<T> RunAsync<T>(Func<Task<T>> action, int attempts, Func<int, Task> wait)
    {
        int pause = 100;
        for (int attempt = 1; ; attempt++)
        {
            try
            {
                return await action();
            }
            catch (TimeoutException) when (attempt < attempts)
            {
                await wait(pause);
                pause *= 2;
            }
        }
    }
}
