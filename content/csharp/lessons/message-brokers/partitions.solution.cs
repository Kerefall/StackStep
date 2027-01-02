public class Topic(int partitions)
{
    private readonly List<string>[] logs =
        Enumerable.Range(0, partitions).Select(_ => new List<string>()).ToArray();

    public int Send(int key, string value)
    {
        int partition = key % partitions;
        logs[partition].Add(value);
        return partition;
    }

    public List<string> Read(int partition, int offset) => logs[partition].Skip(offset).ToList();
}
