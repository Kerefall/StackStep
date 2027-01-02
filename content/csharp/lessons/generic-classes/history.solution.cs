public class Recent<T>(int capacity)
{
    private readonly List<T> items = [];

    public IReadOnlyList<T> Items => items;

    public void Add(T item)
    {
        items.Add(item);
        if (items.Count > capacity)
        {
            items.RemoveAt(0);
        }
    }
}
