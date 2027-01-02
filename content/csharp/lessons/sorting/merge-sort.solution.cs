public static class Sorter
{
    public static List<int> Sort(List<int> items)
    {
        if (items.Count <= 1)
        {
            return [.. items];
        }
        int half = items.Count / 2;
        return Merge(Sort(items[..half]), Sort(items[half..]));
    }

    private static List<int> Merge(List<int> a, List<int> b)
    {
        List<int> result = [];
        int i = 0, j = 0;
        while (i < a.Count && j < b.Count)
        {
            result.Add(a[i] <= b[j] ? a[i++] : b[j++]);
        }
        result.AddRange(a[i..]);
        result.AddRange(b[j..]);
        return result;
    }
}
