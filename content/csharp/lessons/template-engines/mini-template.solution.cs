using System.Text;

public static class Template
{
    public static string Render(string text, Dictionary<string, string> values)
    {
        var result = new StringBuilder();
        int position = 0;
        while (true)
        {
            int open = text.IndexOf("{{", position, StringComparison.Ordinal);
            int close = open < 0 ? -1 : text.IndexOf("}}", open, StringComparison.Ordinal);
            if (close < 0)
            {
                result.Append(text[position..]);
                return result.ToString();
            }
            result.Append(text[position..open]);
            string name = text[(open + 2)..close].Trim();
            result.Append(Escape(values.GetValueOrDefault(name) ?? ""));
            position = close + 2;
        }
    }

    private static string Escape(string value) =>
        value.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;");
}
