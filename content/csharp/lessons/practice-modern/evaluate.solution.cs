public abstract record Expr;
public record Num(int Value) : Expr;
public record Add(Expr Left, Expr Right) : Expr;
public record Mul(Expr Left, Expr Right) : Expr;

public static class Calc
{
    public static int Eval(Expr e) => e switch
    {
        Num n => n.Value,
        Add(var l, var r) => Eval(l) + Eval(r),
        Mul(var l, var r) => Eval(l) * Eval(r),
        _ => throw new InvalidOperationException("неизвестное выражение")
    };

    public static string Show(Expr e) => e switch
    {
        Num n => $"{n.Value}",
        Add(var l, var r) => $"({Show(l)} + {Show(r)})",
        Mul(var l, var r) => $"({Show(l)} * {Show(r)})",
        _ => throw new InvalidOperationException("неизвестное выражение")
    };
}
