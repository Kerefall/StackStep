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
        if (!container.Services.TryGetValue(typeof(T), out var service))
        {
            throw new InvalidOperationException($"Сервис {typeof(T).Name} не зарегистрирован");
        }
        if (service.Lifetime == Lifetime.Transient)
        {
            return (T)service.Factory(this);
        }

        var cache = service.Lifetime == Lifetime.Singleton ? container.Singletons : scoped;
        if (!cache.TryGetValue(typeof(T), out object? value))
        {
            value = service.Factory(this);
            cache[typeof(T)] = value;
        }
        return (T)value;
    }
}
