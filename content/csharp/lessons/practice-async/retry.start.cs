public static class Retry
{
    public static async Task<T> RunAsync<T>(Func<Task<T>> action, int attempts, Func<int, Task> wait)
    {
        return await action();
    }
}
