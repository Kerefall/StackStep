public static class Connection
{
    public static string? Get(string cs, string key)
    {
        foreach (string pair in cs.Split(';', StringSplitOptions.RemoveEmptyEntries))
        {
            string[] kv = pair.Split('=', 2);
            if (kv.Length == 2 && IsKey(kv[0], key))
            {
                return kv[1].Trim();
            }
        }
        return null;
    }

    public static string Safe(string cs) =>
        string.Join(";", cs.Split(';').Select(pair =>
        {
            string[] kv = pair.Split('=', 2);
            return kv.Length == 2 && IsKey(kv[0], "Password") ? $"{kv[0]}=***" : pair;
        }));

    private static bool IsKey(string actual, string expected) =>
        actual.Trim().Equals(expected, StringComparison.OrdinalIgnoreCase);
}
