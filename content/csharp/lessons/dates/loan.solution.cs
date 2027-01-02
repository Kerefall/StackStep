public static class Loans
{
    public static DateOnly Due(DateOnly taken) => taken.AddDays(14);

    public static int Fine(DateOnly taken, DateOnly returned)
    {
        int late = returned.DayNumber - Due(taken).DayNumber;
        return Math.Max(0, late) * 5;
    }
}
