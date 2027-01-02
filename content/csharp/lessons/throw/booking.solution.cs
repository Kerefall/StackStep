public static class Booking
{
    public static int Reserve(int freeSeats, int guests)
    {
        if (guests < 1)
        {
            throw new ArgumentOutOfRangeException(nameof(guests));
        }
        if (guests > freeSeats)
        {
            throw new InvalidOperationException($"Свободно мест: {freeSeats}");
        }
        return freeSeats - guests;
    }
}
