public class JobQueue(int maxAttempts)
{
    private readonly Queue<(string Name, Func<Task> Job, int Attempt)> queue = new();

    public List<string> Done { get; } = [];
    public List<string> Failed { get; } = [];

    public void Enqueue(string name, Func<Task> job) => queue.Enqueue((name, job, 1));

    public async Task RunAsync()
    {
        while (queue.Count > 0)
        {
            var (name, job, attempt) = queue.Dequeue();
            await job();
            Done.Add(name);
        }
    }
}
