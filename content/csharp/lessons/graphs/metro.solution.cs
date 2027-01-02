public static class Metro
{
    public static List<string> Path(Dictionary<string, List<string>> map, string from, string to)
    {
        Dictionary<string, string> cameFrom = new() { [from] = from };
        Queue<string> queue = new([from]);
        while (queue.Count > 0)
        {
            string place = queue.Dequeue();
            foreach (string next in map[place])
            {
                if (cameFrom.TryAdd(next, place))
                {
                    queue.Enqueue(next);
                }
            }
        }

        if (!cameFrom.ContainsKey(to))
        {
            return [];
        }

        List<string> path = [to];
        while (path[^1] != from)
        {
            path.Add(cameFrom[path[^1]]);
        }
        path.Reverse();
        return path;
    }
}
