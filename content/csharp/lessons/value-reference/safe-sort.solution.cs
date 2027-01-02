public static class Report
{
    public static List<int> Sorted(List<int> source)
    {
        List<int> copy = [.. source];
        copy.Sort();
        return copy;
    }
}
