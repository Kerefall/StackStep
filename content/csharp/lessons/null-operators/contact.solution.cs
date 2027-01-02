public record Person(string Name, string? Nick, string? Email);

public static class Contacts
{
    public static string Display(Person? p) => p?.Nick ?? p?.Name ?? "аноним";

    public static string? EmailDomain(Person? p) => p?.Email?.Split('@')[1];
}
