public enum Lifetime
{
    Transient,
    Scoped,
    Singleton
}

public class Container
{
    internal Dictionary<Type, (Lifetime Lifetime, Func<Scope, object> Factory)> Services { get; } = new();
    internal Dictionary<Type, object> Singletons { get; } = new();

    public void Add<T>(Lifetime lifetime, Func<Scope, T> factory) where T : class
    {
        Services[typeof(T)] = (lifetime, factory);
    }

    public Scope CreateScope() => new(this);
}

public class Scope(Container container)
{
    private readonly Dictionary<Type, object> scoped = new();

    public T Get<T>() where T : class
    {
        var (lifetime, factory) = container.Services[typeof(T)];
        return (T)factory(this);
    }
}
