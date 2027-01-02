record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    // Окончание записи
    public DateTime End => Start;
}

static class Studio
{
    public static readonly string[] Rooms = ["Гончарная", "Столярная", "Швейная"];

    public static bool HasRoom(string? room)
    {
        // Есть ли такая мастерская
        return false;
    }
}
