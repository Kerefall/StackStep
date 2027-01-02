public static class Friends
{
    public static int CountCommon(List<int> a, List<int> b)
    {
        HashSet<int> known = new(b);
        int count = 0;
        foreach (int id in a)
        {
            if (known.Contains(id))
            {
                count++;
            }
        }
        return count;
    }
}
