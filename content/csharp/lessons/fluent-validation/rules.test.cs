var v = new Validator<Trip>()
    .Rule("City", t => t.City.Length > 0, "пусто")
    .Rule("City", t => !t.City.Contains('!'), "лишний знак")
    .Rule("City", t => t.City.Length >= 3, "коротко")
    .Rule("End", t => t.End > t.Start, "раньше отъезда");
await Check.Test("верные данные", () => Check.Equal(0, v.Validate(new Trip("Омск", 1, 5)).Count));
await Check.Test("несколько ошибок поля", () => Check.Equal("лишний знак,коротко", string.Join(",", v.Validate(new Trip("О!", 1, 5))["City"])));
await Check.Test("ошибки разных полей", () =>
{
    var e = v.Validate(new Trip("", 5, 1));
    Check.Equal(2, e.Count);
    Check.Equal("раньше отъезда", e["End"][0]);
});
await Check.Test("повторный вызов", () => { v.Validate(new Trip("", 5, 1)); Check.Equal(0, v.Validate(new Trip("Омск", 1, 5)).Count); });

record Trip(string City, int Start, int End);
