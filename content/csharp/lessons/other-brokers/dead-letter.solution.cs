public static class Processor
{
    public static List<string> Run(IEnumerable<string> messages, Func<string, bool> handle, int maxAttempts)
    {
        var dead = new List<string>();
        foreach (var message in messages)
        {
            bool done = false;
            for (int attempt = 0; attempt < maxAttempts && !done; attempt++)
            {
                done = handle(message);
            }
            if (!done)
            {
                dead.Add(message);
            }
        }
        return dead;
    }
}
