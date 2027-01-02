public static class Partitions
{
    public static (string Key, int Percent) Hottest(List<string> keys)
    {
        var top = keys
            .GroupBy(k => k)
            .OrderByDescending(g => g.Count())
            .ThenBy(g => g.Key, StringComparer.Ordinal)
            .First();
        return (top.Key, top.Count() * 100 / keys.Count);
    }
}
