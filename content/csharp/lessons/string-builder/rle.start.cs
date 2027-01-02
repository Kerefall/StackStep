using System.Text;

public static class Zip
{
    public static string Pack(string text)
    {
        var sb = new StringBuilder();
        int i = 0;
        while (i < text.Length)
        {
            sb.Append(text[i]);
            i++;
        }
        return sb.ToString();
    }
}
