public class Topic(int partitions)
{
    public int Send(int key, string value) => 0;

    public List<string> Read(int partition, int offset) => [];
}
