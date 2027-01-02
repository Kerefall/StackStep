public record Bill(string City, int Sum);

public static class Report
{
    public static Dictionary<string, int> AverageByCity(List<Bill> checks)
    {
        return new();
    }
}
