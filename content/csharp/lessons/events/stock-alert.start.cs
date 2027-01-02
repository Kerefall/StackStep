public class Shelf(int count, int limit)
{
    public int Count { get; private set; } = count;

    public event Action<int>? RunningLow;

    public void Take(int n)
    {
        Count -= n;
        RunningLow?.Invoke(limit);
    }
}
