public record Result(string Name, int Points, int Seconds);

public static class Board
{
    public static List<string> Top(List<Result> results, int count)
    {
        return results.Select(r => r.Name).ToList();
    }
}
