public static class Nick
{
    public static string Clean(string raw)
    {
        string nick = raw.Trim().ToLowerInvariant().Replace(" ", "_");
        return nick == "" ? "гость" : nick;
    }
}
