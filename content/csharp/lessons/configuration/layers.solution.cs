public static class Config
{
    public static Dictionary<string, string> Merge(List<Dictionary<string, string>> layers)
    {
        var result = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
        foreach (var layer in layers)
        {
            foreach (var (key, value) in layer)
            {
                result[key.Replace("__", ":")] = value;
            }
        }
        return result;
    }
}
