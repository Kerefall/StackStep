var time = new DateTime(2027, 1, 1, 12, 0, 0);
int made = 0;
TtlCache<int> Make()
{
    time = new DateTime(2027, 1, 1, 12, 0, 0);
    made = 0;
    return new TtlCache<int>(() => time, TimeSpan.FromMinutes(10));
}
await Check.Test("второй раз из кэша", () =>
{
    var c = Make();
    c.GetOrCreate("a", () => ++made);
    time = time.AddMinutes(9);
    Check.Equal(1, c.GetOrCreate("a", () => ++made));
});
await Check.Test("срок вышел", () =>
{
    var c = Make();
    c.GetOrCreate("a", () => ++made);
    time = time.AddMinutes(10);
    Check.Equal(2, c.GetOrCreate("a", () => ++made));
    time = time.AddMinutes(9);
    Check.Equal(2, c.GetOrCreate("a", () => ++made));
});
await Check.Test("разные ключи", () =>
{
    var c = Make();
    Check.Equal(1, c.GetOrCreate("a", () => ++made));
    Check.Equal(2, c.GetOrCreate("b", () => ++made));
});
await Check.Test("удаление", () =>
{
    var c = Make();
    c.GetOrCreate("a", () => ++made);
    c.Remove("a");
    Check.Equal(2, c.GetOrCreate("a", () => ++made));
});
