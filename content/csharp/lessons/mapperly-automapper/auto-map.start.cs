public static class AutoMap
{
    public static T Map<T>(object source) where T : new()
    {
        return new T();
    }
}
