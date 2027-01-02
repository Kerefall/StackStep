public class Validator<T>
{
    private readonly List<(string Field, Func<T, bool> IsValid, string Message)> rules = [];

    public Validator<T> Rule(string field, Func<T, bool> isValid, string message)
    {
        rules.Add((field, isValid, message));
        return this;
    }

    public Dictionary<string, List<string>> Validate(T value)
    {
        return rules
            .Where(r => !r.IsValid(value))
            .GroupBy(r => r.Field)
            .ToDictionary(g => g.Key, g => g.Select(r => r.Message).ToList());
    }
}
