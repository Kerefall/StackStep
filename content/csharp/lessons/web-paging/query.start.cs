record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

record BookingPage(IReadOnlyList<Booking> Items, int Page, int Size, int Total);

static class BookingQuery
{
    public static BookingPage Run(IEnumerable<Booking> all, string? room, DateOnly? day, int page, int size)
    {
        // Отбор, сортировка, нужная страница
        return new([], page, size, 0);
    }
}
