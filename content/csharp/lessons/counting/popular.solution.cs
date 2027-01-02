public static class Poll
{
    public static string Winner(string[] votes)
    {
        Dictionary<string, int> counts = new();
        foreach (string vote in votes)
        {
            counts[vote] = counts.GetValueOrDefault(vote) + 1;
        }

        string best = votes[0];
        foreach (string vote in votes)
        {
            if (counts[vote] > counts[best])
            {
                best = vote;
            }
        }
        return best;
    }
}
