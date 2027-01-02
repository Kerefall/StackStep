public static class Extensions
{
    public static string JoinWith(this IEnumerable<int> items, string separator) =>
        string.Join(separator, items);

    public static T SecondOrDefault<T>(this List<T> items, T fallback) =>
        items.Count > 1 ? items[1] : fallback;
}
