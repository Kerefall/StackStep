record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

interface IBookingStore
{
    Booking Add(Booking booking);   // выдаёт номер и сохраняет
    Booking? Find(int id);
    IReadOnlyList<Booking> All();   // по возрастанию номера
    bool Remove(int id);            // false, если такой записи нет
}

class InMemoryBookingStore : IBookingStore
{
    private readonly Dictionary<int, Booking> _items = new();
    private int _lastId;

    public Booking Add(Booking booking)
    {
        var saved = booking with { Id = ++_lastId };
        _items[saved.Id] = saved;
        return saved;
    }

    public Booking? Find(int id) => _items.GetValueOrDefault(id);

    public IReadOnlyList<Booking> All() => _items.Values.OrderBy(b => b.Id).ToList();

    public bool Remove(int id) => _items.Remove(id);
}
