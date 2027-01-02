public class Pipeline<T>
{
    private readonly List<Func<T, T>> steps = [];

    public Pipeline<T> Add(Func<T, T> step)
    {
        return this;
    }

    public Pipeline<T> AddIf(Func<T, bool> condition, Func<T, T> step)
    {
        return this;
    }

    public T Run(T value)
    {
        return value;
    }
}
