public static class Loans
{
    public static DateOnly Due(DateOnly taken) => taken;

    public static int Fine(DateOnly taken, DateOnly returned) => 0;
}
