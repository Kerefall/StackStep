public record Order(string Buyer, int Sum, bool Paid);

public static class Day
{
    public static int Revenue(List<Order> orders) => 0;

    public static bool HasBig(List<Order> orders) => false;

    public static string? LargestBuyer(List<Order> orders) => "";
}
