public class Scenario
{
    private readonly List<(string Prefix, Action<int> Action)> steps = [];

    public void Step(string prefix, Action<int> action) => steps.Add((prefix, action));

    public void Run(string line)
    {
        foreach (var (prefix, action) in steps)
        {
            if (line.StartsWith(prefix))
            {
                action(int.Parse(line[prefix.Length..]));
                return;
            }
        }
        throw new InvalidOperationException($"Нет шага для строки: {line}");
    }
}
