public class Shelf(int count, int limit)
{
    public int Count { get; private set; } = count;

    public event Action<int>? RunningLow;

    public void Take(int n)
    {
        bool wasEnough = Count >= limit;
        Count = Math.Max(0, Count - n);
        if (wasEnough && Count < limit)
        {
            RunningLow?.Invoke(Count);
        }
    }
}
