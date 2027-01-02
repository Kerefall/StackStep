public static class Tools
{
    public static List<T> Filter<T>(List<T> items, Func<T, bool> test)
    {
        List<T> result = [];
        foreach (T item in items)
        {
            if (test(item))
            {
                result.Add(item);
            }
        }
        return result;
    }

    public static List<R> Map<T, R>(List<T> items, Func<T, R> convert)
    {
        List<R> result = [];
        foreach (T item in items)
        {
            result.Add(convert(item));
        }
        return result;
    }
}
