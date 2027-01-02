public class SearchIndex
{
    private readonly Dictionary<string, HashSet<int>> index = new();

    public void Add(int id, string text)
    {
    }

    public List<int> Search(string query) => [];

    private static string[] Words(string text) =>
        text.ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
