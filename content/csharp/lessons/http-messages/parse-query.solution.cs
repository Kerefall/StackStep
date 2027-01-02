public static class Url
{
    public static (string Path, Dictionary<string, string> Query) Parse(string url)
    {
        Dictionary<string, string> query = new();
        string[] parts = url.Split('?', 2);
        if (parts.Length == 2)
        {
            foreach (string pair in parts[1].Split('&', StringSplitOptions.RemoveEmptyEntries))
            {
                string[] kv = pair.Split('=', 2);
                query[kv[0]] = kv.Length == 2 ? kv[1] : "";
            }
        }
        return (parts[0], query);
    }
}
