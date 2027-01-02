public static class Template
{
    public static string Render(string text, Dictionary<string, string> values)
    {
        foreach (var (name, value) in values)
        {
            text = text.Replace("{{" + name + "}}", value);
        }
        return text;
    }
}
