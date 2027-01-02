public record Field(string Name, List<Field> Children)
{
    public Field(string name) : this(name, []) { }
}

public static class Selector
{
    public static Dictionary<string, object> Pick(Dictionary<string, object> data, List<Field> fields)
    {
        Dictionary<string, object> result = new();
        foreach (Field field in fields)
        {
            if (!data.TryGetValue(field.Name, out object? value))
            {
                throw new ArgumentException($"Нет поля {field.Name}");
            }
            result[field.Name] = field.Children.Count == 0
                ? value
                : Pick((Dictionary<string, object>)value, field.Children);
        }
        return result;
    }
}
