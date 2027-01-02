public enum Kind
{
    In,
    Out
}

public record Operation(Kind Kind, string Item, int Count);

public class Warehouse
{
    private readonly Dictionary<string, int> stock = new();

    public bool Apply(Operation op) => true;

    public int Left(string item) => 0;
}
