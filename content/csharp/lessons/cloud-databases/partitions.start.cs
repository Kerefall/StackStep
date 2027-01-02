public static class Partitions
{
    public static (string Key, int Percent) Hottest(List<string> keys)
    {
        return (keys[0], 100);
    }
}
