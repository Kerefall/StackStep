public static class AgeRuleTests
{
    public static bool Passes(Func<int, bool> isFree)
    {
        return isFree(0) && isFree(6) && !isFree(7)
            && !isFree(30)
            && !isFree(64) && isFree(65) && isFree(90);
    }
}
