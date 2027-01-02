public static class Turtle
{
    public static string Run(string command) => command.Split(' ') switch
    {
        ["вперёд", var text] when int.TryParse(text, out int steps) => $"шаги: {steps}",
        ["поворот", "налево" or "направо"] => $"поворот: {command.Split(' ')[1]}",
        ["стоп"] => "конец",
        _ => "ошибка"
    };
}
