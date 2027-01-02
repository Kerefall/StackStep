public class Consumer
{
    private readonly HashSet<int> done = [];

    public bool Handle(int messageId, Action work)
    {
        done.Add(messageId);
        work();
        return true;
    }
}
