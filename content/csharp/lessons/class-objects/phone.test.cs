await Check.Test("новый заряжен", () => Check.Equal(100, new Phone().Battery));
await Check.Test("расход", () =>
{
    var p = new Phone();
    p.Use(30);
    p.Use(20);
    Check.Equal(50, p.Battery);
    Check.True(!p.IsDead(), "телефон ещё работает");
});
await Check.Test("не ниже нуля", () =>
{
    var p = new Phone();
    p.Use(130);
    Check.Equal(0, p.Battery);
    Check.True(p.IsDead(), "телефон разряжен");
});
await Check.Test("объекты независимы", () =>
{
    var a = new Phone();
    var b = new Phone();
    a.Use(40);
    Check.Equal(100, b.Battery);
});
