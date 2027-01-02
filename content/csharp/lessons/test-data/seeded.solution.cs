public static class Data
{
    public static List<int> Ages(int seed, int count)
    {
        var random = new Random(seed);
        var ages = new List<int>();
        for (int i = 0; i < count; i++)
        {
            ages.Add(random.Next(18, 66));
        }
        return ages;
    }
}
