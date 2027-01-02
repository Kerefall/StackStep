var dto = AutoMap.Map<BookDto>(new Book { Id = 7, Title = "Мы", Price = 300, Secret = "x" });
await Check.Test("совпадающие свойства", () => Check.Equal("7 Мы", $"{dto.Id} {dto.Title}"));
await Check.Test("другой тип пропущен", () => Check.Equal("", dto.Price));
await Check.Test("лишнее у получателя", () => Check.Equal(0, dto.Rating));

class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public int Price { get; set; }
    public string Secret { get; set; } = "";
}
class BookDto
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public string Price { get; set; } = "";
    public int Rating { get; set; }
}
