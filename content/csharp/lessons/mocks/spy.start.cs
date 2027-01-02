public interface ISender
{
    void Send(string email, string text);
}

public class SpySender : ISender
{
    public List<string> Sent { get; } = [];
    public HashSet<string> Broken { get; } = [];

    public void Send(string email, string text)
    {
    }
}
