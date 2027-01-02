using System.Text;

public static class LogTemplate
{
    public static (string Text, Dictionary<string, object> Fields) Render(string template, params object[] args)
    {
        Dictionary<string, object> fields = new();
        var text = new StringBuilder();
        int position = 0;
        int used = 0;
        while (used < args.Length)
        {
            int open = template.IndexOf('{', position);
            int close = open < 0 ? -1 : template.IndexOf('}', open);
            if (close < 0)
            {
                break;
            }
            text.Append(template[position..open]).Append(args[used]);
            fields[template[(open + 1)..close]] = args[used];
            used++;
            position = close + 1;
        }
        text.Append(template[position..]);
        return (text.ToString(), fields);
    }
}
