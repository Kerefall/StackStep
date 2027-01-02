public interface IDiscount
{
    int Apply(int price);
}

public class PercentDiscount(int percent) : IDiscount
{
    public int Apply(int price) => percent;
}

public class FixedDiscount(int sum) : IDiscount
{
    public int Apply(int price) => sum;
}

public static class Checkout
{
    public static int Pay(int price, List<IDiscount> discounts) => price;
}
