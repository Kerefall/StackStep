record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

static class Studio
{
    public static readonly string[] Rooms = ["Гончарная", "Столярная", "Швейная"];

    public static bool HasRoom(string? room) => room is not null && Rooms.Contains(room);
}

record BookingRequest(string? Client, string? Room, DateTime Start, int Minutes);

record FieldError(string Field, string Message);

static class BookingValidator
{
    public static List<FieldError> Validate(BookingRequest request, DateTime now)
    {
        var errors = new List<FieldError>();
        // Проверьте client, room, minutes и start
        return errors;
    }
}
