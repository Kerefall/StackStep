public enum Light
{
    Red,
    Green,
    Yellow
}

public static class Traffic
{
    public static Light Next(Light current) => current;

    public static bool CanGo(Light current) => true;
}
