public static class Tags
{
    public static List<string> Unique(List<string> tags)
    {
        List<string> result = [];
        foreach (string tag in tags)
        {
            if (!result.Contains(tag))
            {
                result.Add(tag);
            }
        }
        return result;
    }
}
