public enum Light
{
    Red,
    Green,
    Yellow
}

public static class Traffic
{
    public static Light Next(Light current) => current switch
    {
        Light.Red => Light.Green,
        Light.Green => Light.Yellow,
        _ => Light.Red
    };

    public static bool CanGo(Light current) => current == Light.Green;
}
