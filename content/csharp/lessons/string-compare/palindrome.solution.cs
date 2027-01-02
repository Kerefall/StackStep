public static class Text
{
    public static bool IsPalindrome(string s)
    {
        string clean = s.Replace(" ", "").ToLowerInvariant();
        for (int i = 0; i < clean.Length / 2; i++)
        {
            if (clean[i] != clean[clean.Length - 1 - i])
            {
                return false;
            }
        }
        return true;
    }
}
