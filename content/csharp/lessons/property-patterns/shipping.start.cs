public record Parcel(int Grams, string Country, bool Fragile);

public static class Post
{
    public static int Price(Parcel p) => p switch
    {
        _ => 350
    };
}
