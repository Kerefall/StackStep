public static class Gate
{
    public static int FirstRepeat(int[] passes)
    {
        HashSet<int> seen = [];
        foreach (int pass in passes)
        {
            if (!seen.Add(pass))
            {
                return pass;
            }
        }
        return -1;
    }
}
