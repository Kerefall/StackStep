record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

static class OverlapChecks
{
    static Booking B(int hour, int minute, int length, string room = "Швейная") =>
        new(0, "x", room, new DateTime(2027, 3, 10, hour, minute, 0), length);

    // Возвращает названия проваленных проверок
    public static List<string> Run(Func<Booking, Booking, bool> overlaps)
    {
        var failed = new List<string>();
        void Expect(string name, bool expected, Booking a, Booking b)
        {
            if (overlaps(a, b) != expected) failed.Add(name);
        }

        Expect("частичное наложение", true, B(12, 0, 60), B(12, 30, 60));
        // Добавьте свои случаи

        return failed;
    }
}
