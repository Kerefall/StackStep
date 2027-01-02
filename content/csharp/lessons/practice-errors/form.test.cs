string Error(string line)
{
    try
    {
        Form.Parse(line);
        return "ошибки нет";
    }
    catch (FormatException e)
    {
        return e.Message;
    }
}
await Check.Test("всё заполнено", () => Check.Equal(new Guest("Ева", 30, "Орёл"), Form.Parse(" Ева ;30; Орёл")));
await Check.Test("города нет", () => Check.True(Form.Parse("Ева;30;").City == null, "ожидался null"));
await Check.Test("мало полей", () => Check.Equal("Нужно три поля", Error("Ева;30")));
await Check.Test("нет имени", () => Check.Equal("Нет имени", Error("  ;30;Орёл")));
await Check.Test("возраст словом", () => Check.Equal("Неверный возраст", Error("Ева;сорок;Орёл")));
await Check.Test("возраст слишком большой", () => Check.Equal("Неверный возраст", Error("Ева;200;Орёл")));
await Check.Test("граница", () => Check.Equal(150, Form.Parse("Ева;150;Орёл").Age));
