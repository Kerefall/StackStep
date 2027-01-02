public static class Letters
{
    public static int CountVowels(string text)
    {
        int count = 0;
        foreach (char c in text)
        {
            if ("аеёиоуыэюя".Contains(c))
            {
                count++;
            }
        }
        return count;
    }
}
