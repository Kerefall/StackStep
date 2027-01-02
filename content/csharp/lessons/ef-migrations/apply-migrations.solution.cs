public static class Migrator
{
    public static List<string> Pending(List<string> all, List<string> applied)
    {
        if (applied.Except(all).Any())
        {
            throw new InvalidOperationException("В базе есть неизвестная миграция");
        }
        return all.Except(applied).Order(StringComparer.Ordinal).ToList();
    }
}
