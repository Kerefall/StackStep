public static class Booking
{
    public static int Reserve(int freeSeats, int guests)
    {
        return freeSeats - guests;
    }
}
