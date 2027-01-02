public static class Router
{
    public static Dictionary<string, string>? Match(string pattern, string path)
    {
        return pattern == path ? new() : null;
    }
}
