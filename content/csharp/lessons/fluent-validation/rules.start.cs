public class Validator<T>
{
    private readonly List<(string Field, Func<T, bool> IsValid, string Message)> rules = [];

    public Validator<T> Rule(string field, Func<T, bool> isValid, string message)
    {
        return this;
    }

    public Dictionary<string, List<string>> Validate(T value)
    {
        return new();
    }
}
