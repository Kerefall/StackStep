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
        if (Broken.Contains(email))
        {
            throw new InvalidOperationException("Не отправлено");
        }
        Sent.Add($"{email}: {text}");
    }
}
