public static class Search
{
    public static int FindPage(int pages, Func<int, string> load, string word)
    {
        var texts = Enumerable.Range(1, pages).Select(load).ToList();
        return 0;
    }
}
