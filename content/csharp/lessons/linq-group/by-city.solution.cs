public record Bill(string City, int Sum);

public static class Report
{
    public static Dictionary<string, int> AverageByCity(List<Bill> checks)
    {
        return checks
            .GroupBy(c => c.City)
            .Where(g => g.Count() >= 2)
            .ToDictionary(g => g.Key, g => g.Sum(c => c.Sum) / g.Count());
    }
}
