string[] book = ["жили были", "дед и баба", "была курочка", "снесла яичко"];
await Check.Test("нашли", () => Check.Equal(2, Search.FindPage(4, n => book[n - 1], "дед")));
await Check.Test("не нашли", () => Check.Equal(0, Search.FindPage(4, n => book[n - 1], "волк")));
await Check.Test("лишнее не загружено", () =>
{
    List<int> loaded = [];
    Search.FindPage(4, n => { loaded.Add(n); return book[n - 1]; }, "дед");
    Check.Equal("1,2", string.Join(",", loaded));
});
