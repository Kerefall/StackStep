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

    public void Add(Book b) => current[b.Id] = b;

    public void Set(Book b) => current[b.Id] = b;

    public void Remove(int id) => current.Remove(id);

    public List<string> Save()
    {
        List<string> commands = [];
        foreach (int id in original.Keys.Union(current.Keys).Order())
        {
            Book? before = original.GetValueOrDefault(id);
            Book? after = current.GetValueOrDefault(id);
            if (before == null)
            {
                commands.Add($"INSERT {id}");
            }
            else if (after == null)
            {
                commands.Add($"DELETE {id}");
            }
            else if (before != after)
            {
                commands.Add($"UPDATE {id}");
            }
        }

        original.Clear();
        foreach (var (id, book) in current)
        {
            original[id] = book;
        }
        return commands;
    }
}
