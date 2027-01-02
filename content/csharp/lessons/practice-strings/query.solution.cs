public static class Query
{
    public static string Get(string query, string name)
    {
        string[] pairs = query.Split('&');
        foreach (string pair in pairs)
        {
            string[] parts = pair.Split('=');
            if (parts[0] == name)
            {
                return parts[1];
            }
        }
        return "";
    }
}
