public static class Cron
{
    public static bool Matches(string expression, DateTime time)
    {
        string[] fields = expression.Split(' ');
        int[] values = [time.Minute, time.Hour, time.Day, time.Month, (int)time.DayOfWeek];
        for (int i = 0; i < fields.Length; i++)
        {
            if (!fields[i].Split(',').Any(part => PartMatches(part, values[i])))
            {
                return false;
            }
        }
        return true;
    }

    private static bool PartMatches(string part, int value)
    {
        if (part == "*")
        {
            return true;
        }
        if (part.StartsWith("*/"))
        {
            return value % int.Parse(part[2..]) == 0;
        }
        if (part.Contains('-'))
        {
            string[] range = part.Split('-');
            return value >= int.Parse(range[0]) && value <= int.Parse(range[1]);
        }
        return value == int.Parse(part);
    }
}
