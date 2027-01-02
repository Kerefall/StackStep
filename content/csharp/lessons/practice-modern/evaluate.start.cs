public abstract record Expr;
public record Num(int Value) : Expr;
public record Add(Expr Left, Expr Right) : Expr;
public record Mul(Expr Left, Expr Right) : Expr;

public static class Calc
{
    public static int Eval(Expr e) => e switch
    {
        Num n => n.Value,
        _ => 0
    };

    public static string Show(Expr e) => "";
}
