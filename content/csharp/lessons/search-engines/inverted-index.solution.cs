public class SearchIndex
{
    private readonly Dictionary<string, HashSet<int>> index = new();

    public void Add(int id, string text)
    {
        foreach (string word in Words(text))
        {
            if (!index.ContainsKey(word))
            {
                index[word] = [];
            }
            index[word].Add(id);
        }
    }

    public List<int> Search(string query)
    {
        HashSet<int>? result = null;
        foreach (string word in Words(query))
        {
            HashSet<int> found = index.GetValueOrDefault(word) ?? [];
            if (result == null)
            {
                result = [.. found];
            }
            else
            {
                result.IntersectWith(found);
            }
        }
        return result == null ? [] : result.Order().ToList();
    }

    private static string[] Words(string text) =>
        text.ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries);
}
