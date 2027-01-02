public class Pipeline<T>
{
    private readonly List<Func<T, T>> steps = [];

    public Pipeline<T> Add(Func<T, T> step)
    {
        steps.Add(step);
        return this;
    }

    public Pipeline<T> AddIf(Func<T, bool> condition, Func<T, T> step)
    {
        return Add(value => condition(value) ? step(value) : value);
    }

    public T Run(T value)
    {
        foreach (Func<T, T> step in steps)
        {
            value = step(value);
        }
        return value;
    }
}
