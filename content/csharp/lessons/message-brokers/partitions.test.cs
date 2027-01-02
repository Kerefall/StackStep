await Check.Test("один ключ — один раздел", () =>
{
    var t = new Topic(3);
    Check.Equal(1, t.Send(7, "создан"));
    Check.Equal(1, t.Send(7, "оплачен"));
    Check.Equal(2, t.Send(5, "другой"));
    Check.Equal("создан,оплачен", string.Join(",", t.Read(1, 0)));
});
await Check.Test("чтение не удаляет", () =>
{
    var t = new Topic(1);
    t.Send(0, "а"); t.Send(0, "б");
    Check.Equal("б", string.Join(",", t.Read(0, 1)));
    Check.Equal("а,б", string.Join(",", t.Read(0, 0)));
    Check.Equal(0, t.Read(0, 2).Count);
});
