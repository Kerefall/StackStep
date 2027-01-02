public class Rooms(Action<string, string> deliver)
{
    private readonly Dictionary<string, HashSet<string>> rooms = new();

    public void Join(string room, string id)
    {
        if (!rooms.ContainsKey(room))
        {
            rooms[room] = [];
        }
        rooms[room].Add(id);
    }

    public void Leave(string room, string id)
    {
        if (rooms.TryGetValue(room, out var members))
        {
            members.Remove(id);
        }
    }

    public void Disconnect(string id)
    {
        foreach (var members in rooms.Values)
        {
            members.Remove(id);
        }
    }

    public void Send(string room, string from, string text)
    {
        if (!rooms.TryGetValue(room, out var members) || !members.Contains(from))
        {
            return;
        }
        foreach (string id in members.Where(m => m != from).Order(StringComparer.Ordinal))
        {
            deliver(id, text);
        }
    }
}
