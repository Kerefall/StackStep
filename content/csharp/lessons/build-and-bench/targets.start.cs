public static class Build
{
    public static List<string> Plan(Dictionary<string, string[]> deps, string target)
    {
        return [target];
    }
}
