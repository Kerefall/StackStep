public record Reader(int Id, string Name);
public record Loan(int ReaderId, string Book);

public static class Library
{
    public static List<string> Taken(List<Reader> readers, List<Loan> loans)
    {
        return loans
            .Join(readers, l => l.ReaderId, r => r.Id, (l, r) => $"{r.Name} — {l.Book}")
            .OrderBy(s => s, StringComparer.Ordinal)
            .ToList();
    }
}
