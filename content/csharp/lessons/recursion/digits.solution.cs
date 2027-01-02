public static class Digits
{
    public static int Sum(int n)
    {
        if (n < 10)
        {
            return n;
        }
        return n % 10 + Sum(n / 10);
    }
}
