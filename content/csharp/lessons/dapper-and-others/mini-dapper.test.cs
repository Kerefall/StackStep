var books = Mapper.Map<Book>([
    new() { ["id"] = 1, ["TITLE"] = "Мы", ["note"] = "лишнее" },
    new() { ["id"] = 2, ["title"] = null }
]);
await Check.Test("число строк", () => Check.Equal(2, books.Count));
await Check.Test("значения", () => Check.Equal("1 Мы", $"{books[0].Id} {books[0].Title}"));
await Check.Test("null", () => Check.True(books[1].Title == null, "ожидался null"));
await Check.Test("нет столбца", () => Check.Equal(0, Mapper.Map<Book>([new() { ["title"] = "А" }])[0].Id));
await Check.Test("нет строк", () => Check.Equal(0, Mapper.Map<Book>([]).Count));

class Book
{
    public int Id { get; set; }
    public string? Title { get; set; }
}
