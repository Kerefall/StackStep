public static class Stairs
{
    public static long Ways(int n)
    {
        long previous = 0, current = 1;
        for (int i = 0; i < n; i++)
        {
            (previous, current) = (current, previous + current);
        }
        return current;
    }
}
