public static class Cleaner
{
    public static List<string> Order(Dictionary<string, string[]> refs)
    {
        var seen = new HashSet<string>();
        var result = new List<string>();

        void Visit(string table)
        {
            if (!seen.Add(table))
            {
                return;
            }
            foreach (var parent in refs[table])
            {
                Visit(parent);
            }
            result.Add(table);
        }

        foreach (var table in refs.Keys)
        {
            Visit(table);
        }
        result.Reverse();
        return result;
    }
}
