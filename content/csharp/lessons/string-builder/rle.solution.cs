using System.Text;

public static class Zip
{
    public static string Pack(string text)
    {
        var sb = new StringBuilder();
        int i = 0;
        while (i < text.Length)
        {
            int start = i;
            while (i < text.Length && text[i] == text[start])
            {
                i++;
            }
            sb.Append(text[start]);
            sb.Append(i - start);
        }
        return sb.ToString();
    }
}
