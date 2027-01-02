public static class Filters
{
    public static Func<int[], string> Apply(
        Func<int[], string> handler,
        List<Func<int[], Func<int[], string>, string>> filters)
    {
        return handler;
    }

    public static string NonNegative(int[] args, Func<int[], string> next)
    {
        return next(args);
    }
}
