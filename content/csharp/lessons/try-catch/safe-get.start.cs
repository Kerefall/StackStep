public static class Calc
{
    public static string Run(string expression)
    {
        string[] parts = expression.Split(' ');
        int a = int.Parse(parts[0]);
        int b = int.Parse(parts[2]);
        return $"{a + b}";
    }
}
