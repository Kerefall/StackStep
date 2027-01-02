public class Pass(string title, int price)
{
    public string Title { get; } = title;
    public int Price { get; } = price;
}

public class FamilyPass(string title, int price, int people) : Pass(title, price)
{
    public int People { get; } = people;
    public int PricePerPerson() => Price / People;
}
