public static class Pipeline
{
    public static List<string> Run(List<(string Name, Func<bool> Step)> steps)
    {
        var report = new List<string>();
        bool failed = false;
        foreach (var (name, step) in steps)
        {
            if (failed)
            {
                report.Add($"{name}: skip");
            }
            else if (step())
            {
                report.Add($"{name}: ok");
            }
            else
            {
                report.Add($"{name}: fail");
                failed = true;
            }
        }
        return report;
    }
}
