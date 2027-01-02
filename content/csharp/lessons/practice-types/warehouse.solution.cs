public enum Kind
{
    In,
    Out
}

public record Operation(Kind Kind, string Item, int Count);

public class Warehouse
{
    private readonly Dictionary<string, int> stock = new();

    public bool Apply(Operation op)
    {
        int change = op.Kind == Kind.In ? op.Count : -op.Count;
        int next = Left(op.Item) + change;
        if (next < 0)
        {
            return false;
        }
        stock[op.Item] = next;
        return true;
    }

    public int Left(string item) => stock.GetValueOrDefault(item);
}
