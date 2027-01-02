public static class Seq
{
    public static IEnumerable<int> Evens()
    {
        int n = 0;
        while (true)
        {
            yield return n;
            n += 2;
        }
    }

    public static IEnumerable<List<int>> Batch(IEnumerable<int> source, int size)
    {
        List<int> batch = [];
        foreach (int item in source)
        {
            batch.Add(item);
            if (batch.Count == size)
            {
                yield return batch;
                batch = [];
            }
        }
        if (batch.Count > 0)
        {
            yield return batch;
        }
    }
}
