public static class Search
{
    public static int FindPage(int pages, Func<int, string> load, string word)
    {
        return Enumerable.Range(1, pages).FirstOrDefault(n => load(n).Contains(word));
    }
}
