public static class Runner
{
    public static List<string> Run(Func<int, int> f, (int Input, int Expected)[] cases)
    {
        var failed = new List<string>();
        foreach (var (input, expected) in cases)
        {
            try
            {
                int actual = f(input);
                if (actual != expected)
                {
                    failed.Add($"{input}: ждали {expected}, получили {actual}");
                }
            }
            catch (Exception)
            {
                failed.Add($"{input}: ошибка");
            }
        }
        return failed;
    }
}
