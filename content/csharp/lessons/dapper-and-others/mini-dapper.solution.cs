public static class Mapper
{
    public static List<T> Map<T>(List<Dictionary<string, object?>> rows) where T : new()
    {
        var properties = typeof(T).GetProperties()
            .ToDictionary(p => p.Name, StringComparer.OrdinalIgnoreCase);
        List<T> result = [];
        foreach (var row in rows)
        {
            T item = new();
            foreach (var (column, value) in row)
            {
                if (properties.TryGetValue(column, out var property))
                {
                    property.SetValue(item, value);
                }
            }
            result.Add(item);
        }
        return result;
    }
}
