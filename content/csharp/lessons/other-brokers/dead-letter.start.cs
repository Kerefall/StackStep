public static class Processor
{
    public static List<string> Run(IEnumerable<string> messages, Func<string, bool> handle, int maxAttempts)
    {
        var dead = new List<string>();
        return dead;
    }
}
