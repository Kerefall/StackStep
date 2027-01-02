public record Page<T>(List<T> Items, int Total, int Pages);

public static class Paging
{
    public static Page<T> Get<T>(IEnumerable<T> source, int page, int pageSize)
    {
        List<T> all = source.ToList();
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 100);
        int pages = (all.Count + pageSize - 1) / pageSize;
        List<T> items = page > pages ? [] : all.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return new Page<T>(items, all.Count, pages);
    }
}
