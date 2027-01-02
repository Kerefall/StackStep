public record Book(int Id, string Title, int Price);

public class Tracker
{
    private readonly Dictionary<int, Book> original = new();
    private readonly Dictionary<int, Book> current = new();

    public void Attach(Book b)
    {
        original[b.Id] = b;
        current[b.Id] = b;
    }

    public void Add(Book b)
    {
    }

    public void Set(Book b)
    {
    }

    public void Remove(int id)
    {
    }

    public List<string> Save() => [];
}
