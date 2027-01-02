public static class Timer24
{
    public static string TwoDigits(int n)
    {
        return n < 10 ? $"0{n}" : $"{n}";
    }

    public static string Format(int seconds)
    {
        return $"{TwoDigits(seconds / 60)}:{TwoDigits(seconds % 60)}";
    }
}
