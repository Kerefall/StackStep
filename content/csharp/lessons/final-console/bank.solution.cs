public class Bank
{
    private readonly Dictionary<string, List<int>> operations = new();

    public void Open(string id)
    {
        if (!operations.TryAdd(id, []))
        {
            throw new InvalidOperationException($"Счёт {id} уже есть");
        }
    }

    public void Deposit(string id, int sum)
    {
        CheckSum(sum);
        Find(id).Add(sum);
    }

    public void Transfer(string from, string to, int sum)
    {
        CheckSum(sum);
        List<int> source = Find(from);
        List<int> target = Find(to);
        if (source.Sum() < sum)
        {
            throw new InvalidOperationException("Недостаточно денег");
        }
        source.Add(-sum);
        target.Add(sum);
    }

    public int Balance(string id) => Find(id).Sum();

    public List<string> History(string id) =>
        Find(id).Select(sum => sum > 0 ? $"+{sum}" : $"{sum}").ToList();

    private List<int> Find(string id) =>
        operations.TryGetValue(id, out List<int>? found)
            ? found
            : throw new KeyNotFoundException($"Нет счёта {id}");

    private static void CheckSum(int sum)
    {
        if (sum <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(sum));
        }
    }
}
