public class Fraction
{
    public Fraction(int top, int bottom)
    {
        Top = top;
        Bottom = bottom;
    }

    public int Top { get; }
    public int Bottom { get; }

    public static Fraction Multiply(Fraction a, Fraction b) =>
        new Fraction(a.Top * b.Top, a.Bottom * b.Bottom);

    public override string ToString() => $"{Top}/{Bottom}";
}
