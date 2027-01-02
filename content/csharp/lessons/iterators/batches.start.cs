public static class Seq
{
    public static IEnumerable<int> Evens()
    {
        yield return 0;
    }

    public static IEnumerable<List<int>> Batch(IEnumerable<int> source, int size)
    {
        yield return source.ToList();
    }
}
