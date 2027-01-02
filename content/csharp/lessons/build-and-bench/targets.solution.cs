public static class Build
{
    public static List<string> Plan(Dictionary<string, string[]> deps, string target)
    {
        var order = new List<string>();

        void Visit(string name)
        {
            if (order.Contains(name))
            {
                return;
            }
            foreach (var dep in deps[name])
            {
                Visit(dep);
            }
            order.Add(name);
        }

        Visit(target);
        return order;
    }
}
