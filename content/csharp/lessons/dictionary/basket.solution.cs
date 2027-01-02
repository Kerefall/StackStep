public static class Shop
{
    public static int Total(Dictionary<string, int> prices, List<string> basket)
    {
        int total = 0;
        foreach (string item in basket)
        {
            if (prices.TryGetValue(item, out int price))
            {
                total += price;
            }
        }
        return total;
    }
}
