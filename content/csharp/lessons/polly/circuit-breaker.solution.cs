public class CircuitBreaker(int limit, TimeSpan pause, Func<DateTime> now)
{
    private int failures;
    private DateTime openedAt;

    public T Run<T>(Func<T> action)
    {
        if (failures >= limit && now() - openedAt < pause)
        {
            throw new InvalidOperationException("Предохранитель разомкнут");
        }

        try
        {
            T result = action();
            failures = 0;
            return result;
        }
        catch
        {
            failures++;
            if (failures >= limit)
            {
                openedAt = now();
            }
            throw;
        }
    }
}
