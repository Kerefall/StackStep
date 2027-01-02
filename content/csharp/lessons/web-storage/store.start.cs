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
    public Booking Add(Booking booking) => booking;

    public Booking? Find(int id) => null;

    public IReadOnlyList<Booking> All() => [];

    public bool Remove(int id) => false;
}
