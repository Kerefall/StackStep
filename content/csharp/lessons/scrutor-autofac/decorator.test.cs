await Check.Test("цена верная", () => Check.Equal(3, new CachedStore(new SlowStore()).Price("чай")));
await Check.Test("второй раз из памяти", () =>
{
    var slow = new SlowStore();
    var store = new CachedStore(slow);
    store.Price("чай");
    store.Price("чай");
    Check.Equal(1, slow.Calls);
});
await Check.Test("разные товары", () =>
{
    var slow = new SlowStore();
    var store = new CachedStore(slow);
    Check.Equal(7, store.Price("чай") + store.Price("кофе"));
    Check.Equal(2, slow.Calls);
});

class SlowStore : IStore
{
    public int Calls { get; private set; }
    public int Price(string item)
    {
        Calls++;
        return item.Length;
    }
}
