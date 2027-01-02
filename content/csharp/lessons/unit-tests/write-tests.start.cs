public static class AgeRuleTests
{
    public static bool Passes(Func<int, bool> isFree)
    {
        return isFree(3) && !isFree(30);
    }
}
