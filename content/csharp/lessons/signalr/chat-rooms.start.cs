public class Rooms(Action<string, string> deliver)
{
    private readonly Dictionary<string, HashSet<string>> rooms = new();

    public void Join(string room, string id)
    {
    }

    public void Leave(string room, string id)
    {
    }

    public void Disconnect(string id)
    {
    }

    public void Send(string room, string from, string text)
    {
        deliver(from, text);
    }
}
