public class TtlCache<T>(Func<DateTime> now, TimeSpan ttl)
{
    private readonly Dictionary<string, (T Value, DateTime Created)> items = new();

    public T GetOrCreate(string key, Func<T> create)
    {
        if (items.TryGetValue(key, out var item) && now() - item.Created < ttl)
        {
            return item.Value;
        }
        T value = create();
        items[key] = (value, now());
        return value;
    }

    public void Remove(string key) => items.Remove(key);
}
