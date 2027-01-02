public static class Filters
{
    public static Func<int[], string> Apply(
        Func<int[], string> handler,
        List<Func<int[], Func<int[], string>, string>> filters)
    {
        for (int i = filters.Count - 1; i >= 0; i--)
        {
            var filter = filters[i];
            var next = handler;
            handler = args => filter(args, next);
        }
        return handler;
    }

    public static string NonNegative(int[] args, Func<int[], string> next)
    {
        return args.Any(a => a < 0) ? "400" : next(args);
    }
}
