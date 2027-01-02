public static class Weather
{
    public static async Task<string> ReportAsync(Func<string, Task<int>> load, string city)
    {
        await Task.Yield();
        return $"{city}: {load(city)}";
    }
}
