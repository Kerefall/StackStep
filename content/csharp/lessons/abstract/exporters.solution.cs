public abstract class Exporter
{
    protected abstract string Header();
    protected abstract string Row(string name, int sum);

    public string Export(List<(string Name, int Sum)> data)
    {
        List<string> lines = [Header()];
        foreach (var (name, sum) in data)
        {
            lines.Add(Row(name, sum));
        }
        return string.Join("\n", lines);
    }
}

public class CsvExporter : Exporter
{
    protected override string Header() => "имя;сумма";
    protected override string Row(string name, int sum) => $"{name};{sum}";
}

public class TextExporter : Exporter
{
    protected override string Header() => "Отчёт";
    protected override string Row(string name, int sum) => $"- {name}: {sum}";
}
