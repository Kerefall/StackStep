public class Grains<T>(Func<int, T> create)
{
    public int Count => 0;

    public T Get(int key) => create(key);
}
