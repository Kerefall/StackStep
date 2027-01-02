public static class Cleaner
{
    public static List<string> Order(Dictionary<string, string[]> refs)
    {
        return refs.Keys.ToList();
    }
}
