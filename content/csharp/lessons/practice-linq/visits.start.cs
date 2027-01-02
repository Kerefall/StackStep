public record Visit(string Name, string Hall, int Minutes);

public static class Club
{
    public static Dictionary<string, int> TotalMinutes(List<Visit> visits) => new();

    public static List<string> Regulars(List<Visit> visits, int min) => [];

    public static string? TopHall(List<Visit> visits) => "";
}
