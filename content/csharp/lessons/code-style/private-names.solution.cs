public static class Style
{
    public static List<string> Check(string[] lines)
    {
        var found = new List<string>();
        for (int i = 0; i < lines.Length; i++)
        {
            if (lines[i].Length > 100)
            {
                found.Add($"{i + 1}: long");
            }
            if (lines[i].EndsWith(' '))
            {
                found.Add($"{i + 1}: space");
            }
        }
        return found;
    }
}
