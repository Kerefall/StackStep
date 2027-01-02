public record Guest(string Name, int Age, string? City);

public static class Form
{
    public static Guest Parse(string line)
    {
        string[] parts = line.Split(';');
        return new Guest(parts[0], int.Parse(parts[1]), parts[2]);
    }
}
