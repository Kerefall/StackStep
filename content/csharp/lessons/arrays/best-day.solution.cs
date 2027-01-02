public static class Week
{
    public static int BestDay(int[] steps)
    {
        int best = 0;
        for (int i = 1; i < steps.Length; i++)
        {
            if (steps[i] > steps[best])
            {
                best = i;
            }
        }
        return best + 1;
    }
}
