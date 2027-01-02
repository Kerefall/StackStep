public static class Pricing
{
    public static Func<int, int> Markup(int percent)
    {
        return price => price;
    }

    public static Func<int, int> Limited(Func<int, int> f, int times)
    {
        return f;
    }
}
