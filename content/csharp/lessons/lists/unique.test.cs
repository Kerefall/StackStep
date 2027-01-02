await Check.Test("есть повтор", () => Check.Equal("кофе,чай", string.Join(",", Tags.Unique(["кофе", "чай", "кофе"]))));
await Check.Test("все одинаковые", () => Check.Equal("а", string.Join(",", Tags.Unique(["а", "а", "а"]))));
await Check.Test("порядок сохраняется", () => Check.Equal("в,а,б", string.Join(",", Tags.Unique(["в", "а", "в", "б", "а"]))));
await Check.Test("пустой список", () => Check.Equal(0, Tags.Unique([]).Count));
await Check.Test("исходный не изменился", () =>
{
    List<string> source = ["x", "x"];
    Tags.Unique(source);
    Check.Equal(2, source.Count);
});
