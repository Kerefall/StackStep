public record Product(string Name, decimal Price)
{
    public Product Discount(int percent) =>
        this with { Price = Price * (100 - percent) / 100 };
}
