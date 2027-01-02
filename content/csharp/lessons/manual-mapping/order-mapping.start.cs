public record Line(string Title, decimal Price, int Count);
public record Order(int Id, List<Line> Lines, string? Comment, string InternalNote);
public record OrderDto(string Number, decimal Total, List<string> Items, string Comment);

public static class OrderMapping
{
    public static OrderDto ToDto(this Order order)
    {
        return new OrderDto("", 0, [], "");
    }
}
