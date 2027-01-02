public class Grains<T>(Func<int, T> create)
{
    private readonly Dictionary<int, T> items = [];

    public int Count => items.Count;

    public T Get(int key)
    {
        if (!items.TryGetValue(key, out var item))
        {
            item = create(key);
            items[key] = item;
        }
        return item;
    }
}
