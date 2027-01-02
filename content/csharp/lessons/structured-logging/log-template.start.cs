public static class LogTemplate
{
    public static (string Text, Dictionary<string, object> Fields) Render(string template, params object[] args)
    {
        return (template, new());
    }
}
