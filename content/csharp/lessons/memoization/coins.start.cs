public static class Coins
{
    public static int Min(int amount, int[] coins)
    {
        int count = 0;
        foreach (int coin in coins.OrderByDescending(c => c))
        {
            count += amount / coin;
            amount %= coin;
        }
        return amount == 0 ? count : -1;
    }
}
