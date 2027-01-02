public class Consumer
{
    private readonly HashSet<int> done = [];

    public bool Handle(int messageId, Action work)
    {
        if (done.Contains(messageId))
        {
            return false;
        }
        work();
        done.Add(messageId);
        return true;
    }
}
