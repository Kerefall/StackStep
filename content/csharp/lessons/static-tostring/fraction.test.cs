await Check.Test("вид", () => Check.Equal("3/4", new Fraction(3, 4).ToString()));
await Check.Test("свойства", () => Check.Equal(4, new Fraction(3, 4).Bottom));
await Check.Test("произведение", () => Check.Equal("3/10", Fraction.Multiply(new Fraction(1, 2), new Fraction(3, 5)).ToString()));
await Check.Test("исходные не меняются", () =>
{
    var a = new Fraction(1, 2);
    Fraction.Multiply(a, new Fraction(3, 5));
    Check.Equal("1/2", a.ToString());
});
