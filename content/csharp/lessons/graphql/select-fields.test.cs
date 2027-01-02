Dictionary<string, object> book = new()
{
    ["id"] = 1, ["title"] = "Мы", ["pages"] = 200,
    ["author"] = new Dictionary<string, object> { ["id"] = 5, ["name"] = "Замятин" }
};
await Check.Test("простые поля", () => Check.Equal("title,id", string.Join(",", Selector.Pick(book, [new("title"), new("id")]).Keys)));
await Check.Test("вложенный выбор", () =>
{
    var r = Selector.Pick(book, [new("author", [new("name")])]);
    var a = (Dictionary<string, object>)r["author"];
    Check.Equal(1, a.Count);
    Check.Equal("Замятин", $"{a["name"]}");
});
await Check.Test("исходные данные целы", () => Check.Equal(2, ((Dictionary<string, object>)book["author"]).Count));
await Check.Test("неизвестное поле", () => Check.Throws<ArgumentException>(() => { Selector.Pick(book, [new("price")]); }));
await Check.Test("неизвестное вложенное", () => Check.Throws<ArgumentException>(() => { Selector.Pick(book, [new("author", [new("age")])]); }));
