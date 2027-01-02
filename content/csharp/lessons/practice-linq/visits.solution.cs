public record Visit(string Name, string Hall, int Minutes);

public static class Club
{
    public static Dictionary<string, int> TotalMinutes(List<Visit> visits) =>
        visits.GroupBy(v => v.Name).ToDictionary(g => g.Key, g => g.Sum(v => v.Minutes));

    public static List<string> Regulars(List<Visit> visits, int min) =>
        visits
            .GroupBy(v => v.Name)
            .Where(g => g.Count() >= min)
            .Select(g => g.Key)
            .Order(StringComparer.Ordinal)
            .ToList();

    public static string? TopHall(List<Visit> visits) =>
        visits
            .GroupBy(v => v.Hall)
            .OrderByDescending(g => g.Select(v => v.Name).Distinct().Count())
            .ThenBy(g => g.Key, StringComparer.Ordinal)
            .Select(g => g.Key)
            .FirstOrDefault();
}
