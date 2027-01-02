public record Person(string Name, string? Nick, string? Email);

public static class Contacts
{
    public static string Display(Person? p) => "";

    public static string? EmailDomain(Person? p) => "";
}
