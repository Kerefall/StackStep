public interface IStore
{
    int Price(string item);
}

public class CachedStore(IStore inner) : IStore
{
    public int Price(string item) => inner.Price(item);
}
