public static class Router
{
    public static Dictionary<string, string>? Match(string pattern, string path)
    {
        string[] expected = pattern.Trim('/').Split('/');
        string[] actual = path.Trim('/').Split('/');
        if (expected.Length != actual.Length)
        {
            return null;
        }

        Dictionary<string, string> values = new();
        for (int i = 0; i < expected.Length; i++)
        {
            if (expected[i].StartsWith('{') && expected[i].EndsWith('}'))
            {
                values[expected[i][1..^1]] = actual[i];
            }
            else if (expected[i] != actual[i])
            {
                return null;
            }
        }
        return values;
    }
}
