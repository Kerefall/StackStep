public static class Cron
{
    public static bool Matches(string expression, DateTime time)
    {
        string[] fields = expression.Split(' ');
        int[] values = [time.Minute, time.Hour, time.Day, time.Month, (int)time.DayOfWeek];
        return true;
    }
}
