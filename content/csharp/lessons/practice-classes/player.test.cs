Player Make()
{
    var p = new Player();
    p.Add("А");
    p.Add("Б");
    p.Add("В");
    return p;
}
await Check.Test("пустой", () =>
{
    var p = new Player();
    p.Next();
    p.Previous();
    Check.Equal("тишина", p.Current);
    Check.Equal(0, p.Count);
});
await Check.Test("первый трек", () => Check.Equal("А", Make().Current));
await Check.Test("вперёд", () =>
{
    var p = Make();
    p.Next();
    Check.Equal("Б", p.Current);
});
await Check.Test("по кругу вперёд", () =>
{
    var p = Make();
    p.Next(); p.Next(); p.Next();
    Check.Equal("А", p.Current);
});
await Check.Test("по кругу назад", () =>
{
    var p = Make();
    p.Previous();
    Check.Equal("В", p.Current);
});
await Check.Test("добавление не сбивает позицию", () =>
{
    var p = Make();
    p.Next();
    p.Add("Г");
    Check.Equal("Б", p.Current);
});
