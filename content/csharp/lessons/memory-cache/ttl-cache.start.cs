public class TtlCache<T>(Func<DateTime> now, TimeSpan ttl)
{
    private readonly Dictionary<string, (T Value, DateTime Created)> items = new();

    public T GetOrCreate(string key, Func<T> create)
    {
        T value = create();
        items[key] = (value, now() + ttl);
        return value;
    }

    public void Remove(string key)
    {
    }
}
