public static class Url
{
    public static (string Path, Dictionary<string, string> Query) Parse(string url)
    {
        Dictionary<string, string> query = new();
        return (url, query);
    }
}
