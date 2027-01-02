public static class Words
{
    public static string? Longest(string?[] words)
    {
        string? best = null;
        foreach (string? word in words)
        {
            if (word == null)
            {
                continue;
            }
            if (best == null || word.Length > best.Length)
            {
                best = word;
            }
        }
        return best;
    }
}
