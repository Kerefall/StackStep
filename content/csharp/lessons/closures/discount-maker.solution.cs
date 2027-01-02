public static class Pricing
{
    public static Func<int, int> Markup(int percent)
    {
        return price => price + price * percent / 100;
    }

    public static Func<int, int> Limited(Func<int, int> f, int times)
    {
        int used = 0;
        return price =>
        {
            if (used >= times)
            {
                return price;
            }
            used++;
            return f(price);
        };
    }
}
