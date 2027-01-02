record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

record BookingPage(IReadOnlyList<Booking> Items, int Page, int Size, int Total);

static class BookingQuery
{
    public static BookingPage Run(IEnumerable<Booking> all, string? room, DateOnly? day, int page, int size)
    {
        page = Math.Max(page, 1);
        size = size < 1 ? 10 : Math.Min(size, 50);

        var found = all
            .Where(b => room is null || b.Room == room)
            .Where(b => day is null || DateOnly.FromDateTime(b.Start) == day)
            .OrderBy(b => b.Start).ThenBy(b => b.Id)
            .ToList();

        long skip = (long)(page - 1) * size;
        List<Booking> items = skip >= found.Count ? [] : found.Skip((int)skip).Take(size).ToList();
        return new(items, page, size, found.Count);
    }
}
