public class SingleFlight
{
    private readonly Dictionary<string, Task<string>> running = new();

    public Task<string> GetAsync(string key, Func<Task<string>> load)
    {
        return load();
    }
}
