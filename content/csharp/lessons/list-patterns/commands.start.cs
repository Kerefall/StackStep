public static class Turtle
{
    public static string Run(string command) => command.Split(' ') switch
    {
        ["стоп"] => "конец",
        _ => "ошибка"
    };
}
