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
            try
            {
                await job();
                Done.Add(name);
            }
            catch (Exception)
            {
                if (attempt < maxAttempts)
                {
                    queue.Enqueue((name, job, attempt + 1));
                }
                else
                {
                    Failed.Add(name);
                }
            }
        }
    }
}
