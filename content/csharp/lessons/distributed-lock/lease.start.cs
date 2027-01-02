public class LockStore(Func<int> now)
{
    private readonly Dictionary<string, (string Owner, int Until)> locks = new();

    public bool Acquire(string name, string owner, int seconds)
    {
        locks[name] = (owner, now() + seconds);
        return true;
    }

    public bool Release(string name, string owner) => locks.Remove(name);
}
