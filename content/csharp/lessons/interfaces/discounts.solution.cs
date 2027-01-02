public interface IDiscount
{
    int Apply(int price);
}

public class PercentDiscount(int percent) : IDiscount
{
    public int Apply(int price) => price * (100 - percent) / 100;
}

public class FixedDiscount(int sum) : IDiscount
{
    public int Apply(int price) => Math.Max(0, price - sum);
}

public static class Checkout
{
    public static int Pay(int price, List<IDiscount> discounts)
    {
        foreach (IDiscount discount in discounts)
        {
            price = discount.Apply(price);
        }
        return price;
    }
}
