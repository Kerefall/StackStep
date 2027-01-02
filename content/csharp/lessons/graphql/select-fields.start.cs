public record Field(string Name, List<Field> Children)
{
    public Field(string name) : this(name, []) { }
}

public static class Selector
{
    public static Dictionary<string, object> Pick(Dictionary<string, object> data, List<Field> fields)
    {
        return data;
    }
}
