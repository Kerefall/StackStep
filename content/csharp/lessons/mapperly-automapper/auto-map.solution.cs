public static class AutoMap
{
    public static T Map<T>(object source) where T : new()
    {
        T result = new();
        foreach (var from in source.GetType().GetProperties())
        {
            var to = typeof(T).GetProperty(from.Name);
            if (to != null && to.PropertyType == from.PropertyType)
            {
                to.SetValue(result, from.GetValue(source));
            }
        }
        return result;
    }
}
