await Check.Test("место есть", () =>
{
    var r = new Recent<int>(3);
    r.Add(1);
    r.Add(2);
    Check.Equal("1,2", string.Join(",", r.Items));
});
await Check.Test("вытеснение", () =>
{
    var r = new Recent<string>(2);
    r.Add("а");
    r.Add("б");
    r.Add("в");
    r.Add("г");
    Check.Equal("в,г", string.Join(",", r.Items));
});
await Check.Test("одно место", () =>
{
    var r = new Recent<int>(1);
    r.Add(5);
    r.Add(6);
    Check.Equal("6", string.Join(",", r.Items));
});
