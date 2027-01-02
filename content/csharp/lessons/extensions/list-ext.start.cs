public static class Extensions
{
    public static string JoinWith(this IEnumerable<int> items, string separator) => "";

    public static T SecondOrDefault<T>(this List<T> items, T fallback) => fallback;
}
