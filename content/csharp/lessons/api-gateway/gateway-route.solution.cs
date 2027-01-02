public static class Gateway
{
    public static string? Resolve(Dictionary<string, string> routes, string path)
    {
        var prefix = routes.Keys
            .Where(p => path == p || path.StartsWith(p + "/"))
            .OrderByDescending(p => p.Length)
            .FirstOrDefault();
        return prefix is null ? null : routes[prefix] + path;
    }
}
