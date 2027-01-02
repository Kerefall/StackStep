await Check.Test("текст", () => Check.Equal("Заказ 15 на 900", LogTemplate.Render("Заказ {Id} на {Sum}", 15, 900).Text));
await Check.Test("поля", () =>
{
    var f = LogTemplate.Render("Заказ {Id} на {Sum}", 15, 900).Fields;
    Check.Equal(2, f.Count);
    Check.Equal("900", $"{f["Sum"]}");
});
await Check.Test("мало аргументов", () => Check.Equal("а 1 {B}!", LogTemplate.Render("а {A} {B}!", 1).Text));
await Check.Test("без вставок", () => Check.Equal("старт", LogTemplate.Render("старт", 5).Text));
await Check.Test("скобки в значении", () => Check.Equal("{x} 2", LogTemplate.Render("{A} {B}", "{x}", 2).Text));
