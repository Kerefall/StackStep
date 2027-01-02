public class LockStore(Func<int> now)
{
    private readonly Dictionary<string, (string Owner, int Until)> locks = new();

    public bool Acquire(string name, string owner, int seconds)
    {
        if (locks.TryGetValue(name, out var current) && now() < current.Until && current.Owner != owner)
        {
            return false;
        }
        locks[name] = (owner, now() + seconds);
        return true;
    }

    public bool Release(string name, string owner)
    {
        if (locks.TryGetValue(name, out var current) && now() < current.Until && current.Owner == owner)
        {
            return locks.Remove(name);
        }
        return false;
    }
}
