await Check.Test("путь и параметры", () =>
{
    var (path, query) = Url.Parse("/books?lang=ru&q=");
    Check.Equal("/books", path);
    Check.Equal("ru", query["lang"]);
    Check.Equal("", query["q"]);
});
await Check.Test("без параметров", () =>
{
    var (path, query) = Url.Parse("/about");
    Check.Equal("/about", path);
    Check.Equal(0, query.Count);
});
await Check.Test("повтор имени", () => Check.Equal("2", Url.Parse("/?a=1&a=2").Query["a"]));
await Check.Test("имя без знака равно", () => Check.Equal("", Url.Parse("/?debug").Query["debug"]));
await Check.Test("равно внутри значения", () => Check.Equal("x=1", Url.Parse("/?f=x=1").Query["f"]));
