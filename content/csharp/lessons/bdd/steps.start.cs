public class Scenario
{
    private readonly List<(string Prefix, Action<int> Action)> steps = [];

    public void Step(string prefix, Action<int> action) => steps.Add((prefix, action));

    public void Run(string line)
    {
    }
}
