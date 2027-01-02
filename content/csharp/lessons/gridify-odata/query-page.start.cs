public record Page<T>(List<T> Items, int Total, int Pages);

public static class Paging
{
    public static Page<T> Get<T>(IEnumerable<T> source, int page, int pageSize)
    {
        return new Page<T>(source.ToList(), 0, 0);
    }
}
