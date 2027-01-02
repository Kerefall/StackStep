public class Mediator
{
    private readonly Dictionary<Type, Func<object, object?>> handlers = new();

    public void Register<TRequest, TResult>(Func<TRequest, TResult> handler) where TRequest : notnull
    {
        if (!handlers.TryAdd(typeof(TRequest), request => handler((TRequest)request)))
        {
            throw new InvalidOperationException($"Обработчик {typeof(TRequest).Name} уже есть");
        }
    }

    public TResult Send<TResult>(object request)
    {
        if (!handlers.TryGetValue(request.GetType(), out var handler))
        {
            throw new InvalidOperationException($"Нет обработчика для {request.GetType().Name}");
        }
        return (TResult)handler(request)!;
    }
}
