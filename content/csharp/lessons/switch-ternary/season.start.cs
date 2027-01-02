int month = int.Parse(Console.ReadLine()!);
string season = month switch
{
    12 or 1 or 2 => "зима",
    _ => "ошибка"
};
Console.WriteLine(season);
