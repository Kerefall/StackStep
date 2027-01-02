public static class Weather
{
    public static async Task<string> ReportAsync(Func<string, Task<int>> load, string city)
    {
        int temperature = await load(city);
        return $"{city}: {temperature}";
    }
}
