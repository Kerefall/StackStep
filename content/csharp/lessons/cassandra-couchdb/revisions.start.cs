public class DocStore
{
    private readonly Dictionary<string, (int Rev, string Body)> docs = new();

    public (int Status, string? Rev) Put(string id, string? rev, string body)
    {
        docs[id] = (1, body);
        return (201, "1");
    }

    public string? Get(string id) => docs.TryGetValue(id, out var d) ? d.Body : null;
}
