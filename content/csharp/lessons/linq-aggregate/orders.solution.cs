public record Order(string Buyer, int Sum, bool Paid);

public static class Day
{
    public static int Revenue(List<Order> orders) =>
        orders.Where(o => o.Paid).Sum(o => o.Sum);

    public static bool HasBig(List<Order> orders) => orders.Any(o => o.Sum > 10000);

    public static string? LargestBuyer(List<Order> orders) => orders.MaxBy(o => o.Sum)?.Buyer;
}
