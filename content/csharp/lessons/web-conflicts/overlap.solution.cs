record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

static class Schedule
{
    public static bool Overlaps(Booking a, Booking b) =>
        a.Room == b.Room && a.Start < b.End && b.Start < a.End;
}
