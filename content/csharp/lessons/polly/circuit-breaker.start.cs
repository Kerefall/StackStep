public class CircuitBreaker(int limit, TimeSpan pause, Func<DateTime> now)
{
    private int failures;
    private DateTime openedAt;

    public T Run<T>(Func<T> action)
    {
        return action();
    }
}
