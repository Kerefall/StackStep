public record Reader(int Id, string Name);
public record Loan(int ReaderId, string Book);

public static class Library
{
    public static List<string> Taken(List<Reader> readers, List<Loan> loans)
    {
        return loans.Select(l => l.Book).ToList();
    }
}
