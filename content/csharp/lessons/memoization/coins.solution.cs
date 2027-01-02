public static class Coins
{
    public static int Min(int amount, int[] coins)
    {
        int[] best = new int[amount + 1];
        for (int total = 1; total <= amount; total++)
        {
            best[total] = -1;
            foreach (int coin in coins)
            {
                if (coin <= total && best[total - coin] >= 0
                    && (best[total] < 0 || best[total - coin] + 1 < best[total]))
                {
                    best[total] = best[total - coin] + 1;
                }
            }
        }
        return best[amount];
    }
}
