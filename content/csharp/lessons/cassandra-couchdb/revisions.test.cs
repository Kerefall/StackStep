await Check.Test("новый документ", () => Check.Equal((201, "1"), new DocStore().Put("a", null, "x")));
await Check.Test("обновление", () =>
{
    var s = new DocStore();
    s.Put("a", null, "x");
    Check.Equal((201, "2"), s.Put("a", "1", "y"));
    Check.Equal("y", s.Get("a") ?? "нет");
});
await Check.Test("устаревшая версия", () =>
{
    var s = new DocStore();
    s.Put("a", null, "x");
    s.Put("a", "1", "y");
    Check.Equal(409, s.Put("a", "1", "z").Status);
    Check.Equal("y", s.Get("a") ?? "нет");
});
await Check.Test("без версии поверх существующего", () =>
{
    var s = new DocStore();
    s.Put("a", null, "x");
    Check.Equal(409, s.Put("a", null, "z").Status);
});
await Check.Test("версия у несуществующего", () => Check.Equal(409, new DocStore().Put("a", "3", "x").Status));
