public record Result(string Name, int Points, int Seconds);

public static class Board
{
    public static List<string> Top(List<Result> results, int count)
    {
        return results
            .OrderByDescending(r => r.Points)
            .ThenBy(r => r.Seconds)
            .ThenBy(r => r.Name, StringComparer.Ordinal)
            .Take(count)
            .Select(r => r.Name)
            .ToList();
    }
}
