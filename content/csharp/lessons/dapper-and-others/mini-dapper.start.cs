public static class Mapper
{
    public static List<T> Map<T>(List<Dictionary<string, object?>> rows) where T : new()
    {
        List<T> result = [];
        foreach (var row in rows)
        {
            result.Add(new T());
        }
        return result;
    }
}
