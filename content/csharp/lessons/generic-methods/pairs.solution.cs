public static class Lists
{
    public static List<T> Interleave<T>(List<T> a, List<T> b)
    {
        List<T> result = [];
        int longest = Math.Max(a.Count, b.Count);
        for (int i = 0; i < longest; i++)
        {
            if (i < a.Count)
            {
                result.Add(a[i]);
            }
            if (i < b.Count)
            {
                result.Add(b[i]);
            }
        }
        return result;
    }
}
