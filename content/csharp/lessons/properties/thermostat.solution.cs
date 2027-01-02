public class Thermostat
{
    public int Target
    {
        get;
        set => field = Math.Clamp(value, 5, 30);
    } = 20;

    public bool IsWarm => Target > 22;
}
