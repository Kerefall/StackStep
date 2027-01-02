public class Bank
{
    private readonly Dictionary<string, List<int>> operations = new();

    public void Open(string id)
    {
        operations[id] = [];
    }

    public void Deposit(string id, int sum)
    {
    }

    public void Transfer(string from, string to, int sum)
    {
    }

    public int Balance(string id) => 0;

    public List<string> History(string id) => [];
}
