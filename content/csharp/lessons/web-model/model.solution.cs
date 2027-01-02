record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

static class Studio
{
    public static readonly string[] Rooms = ["Гончарная", "Столярная", "Швейная"];

    public static bool HasRoom(string? room) => room is not null && Rooms.Contains(room);
}
