public record Product(string Name, decimal Price)
{
    public Product Discount(int percent) => this;
}
