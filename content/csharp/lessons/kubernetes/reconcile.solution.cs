public static class Cluster
{
    public static string Reconcile(int desired, List<bool> pods)
    {
        int healthy = pods.Count(p => p);
        int start = Math.Max(0, desired - healthy);
        int stop = pods.Count - healthy + Math.Max(0, healthy - desired);
        return $"start={start} stop={stop}";
    }
}
