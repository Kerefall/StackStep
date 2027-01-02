public record Parcel(int Grams, string Country, bool Fragile);

public static class Post
{
    public static int Price(Parcel p) => p switch
    {
        { Grams: > 20000 } => throw new ArgumentException("слишком тяжёлая посылка"),
        { Country: not "RU" } => 1500,
        { Fragile: true } => 500,
        { Grams: <= 1000 } => 200,
        _ => 350
    };
}
