public class Pass(string title, int price)
{
    public string Title { get; } = title;
    public int Price { get; } = price;
}

public class FamilyPass(string title, int price, int people) : Pass("", 0)
{
    public int People => 0;
    public int PricePerPerson() => 0;
}
