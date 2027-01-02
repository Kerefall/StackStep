public class Mediator
{
    private readonly Dictionary<Type, Func<object, object?>> handlers = new();

    public void Register<TRequest, TResult>(Func<TRequest, TResult> handler) where TRequest : notnull
    {
    }

    public TResult Send<TResult>(object request)
    {
        return default!;
    }
}
