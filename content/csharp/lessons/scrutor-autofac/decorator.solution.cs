public interface IStore
{
    int Price(string item);
}

public class CachedStore(IStore inner) : IStore
{
    private readonly Dictionary<string, int> cache = new();

    public int Price(string item)
    {
        if (!cache.TryGetValue(item, out int price))
        {
            price = inner.Price(item);
            cache[item] = price;
        }
        return price;
    }
}
