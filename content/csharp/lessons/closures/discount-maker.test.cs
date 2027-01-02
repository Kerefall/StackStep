await Check.Test("наценка", () => Check.Equal(240, Pricing.Markup(20)(200)));
await Check.Test("наценки независимы", () =>
{
    var ten = Pricing.Markup(10);
    var fifty = Pricing.Markup(50);
    Check.Equal(110, ten(100));
    Check.Equal(150, fifty(100));
});
await Check.Test("ограничение", () =>
{
    var f = Pricing.Limited(Pricing.Markup(10), 2);
    Check.Equal("110,110,100,100", $"{f(100)},{f(100)},{f(100)},{f(100)}");
});
await Check.Test("ноль раз", () => Check.Equal(100, Pricing.Limited(Pricing.Markup(10), 0)(100)));
