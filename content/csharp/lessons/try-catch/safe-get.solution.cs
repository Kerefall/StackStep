public static class Calc
{
    public static string Run(string expression)
    {
        string[] parts = expression.Split(' ');
        try
        {
            int a = int.Parse(parts[0]);
            int b = int.Parse(parts[2]);
            int result = parts[1] switch
            {
                "+" => a + b,
                "-" => a - b,
                "*" => a * b,
                _ => a / b
            };
            return $"{result}";
        }
        catch (DivideByZeroException)
        {
            return "деление на ноль";
        }
        catch (FormatException)
        {
            return "не число";
        }
    }
}
