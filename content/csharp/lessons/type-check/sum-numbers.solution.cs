public static class Mixed
{
    public static int Sum(List<object> items)
    {
        int total = 0;
        foreach (object item in items)
        {
            if (item is int number)
            {
                total += number;
            }
            else if (item is string text && int.TryParse(text, out int parsed))
            {
                total += parsed;
            }
        }
        return total;
    }
}
