await Check.Test("тот же объект", () =>
{
    var g = new Grains<List<string>>(_ => []);
    g.Get(15).Add("книга");
    g.Get(15).Add("ручка");
    Check.Equal("книга,ручка", string.Join(",", g.Get(15)));
    Check.Equal(0, g.Get(16).Count);
    Check.Equal(2, g.Count);
});
await Check.Test("создаётся по требованию", () =>
{
    int made = 0;
    var g = new Grains<string>(k => { made++; return "игрок " + k; });
    Check.Equal(0, g.Count);
    Check.Equal("игрок 3", g.Get(3));
    g.Get(3);
    Check.Equal(1, made);
});
