public class SingleFlight
{
    private readonly Dictionary<string, Task<string>> running = new();

    public Task<string> GetAsync(string key, Func<Task<string>> load)
    {
        if (running.TryGetValue(key, out var task) && !task.IsCompleted)
        {
            return task;
        }
        task = load();
        running[key] = task;
        return task;
    }
}
