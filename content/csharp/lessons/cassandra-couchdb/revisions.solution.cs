public class DocStore
{
    private readonly Dictionary<string, (int Rev, string Body)> docs = new();

    public (int Status, string? Rev) Put(string id, string? rev, string body)
    {
        bool exists = docs.TryGetValue(id, out var current);
        string? expected = exists ? $"{current.Rev}" : null;
        if (rev != expected)
        {
            return (409, null);
        }
        int next = current.Rev + 1;
        docs[id] = (next, body);
        return (201, $"{next}");
    }

    public string? Get(string id) => docs.TryGetValue(id, out var d) ? d.Body : null;
}
