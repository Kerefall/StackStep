int month = int.Parse(Console.ReadLine()!);
string season = month switch
{
    12 or 1 or 2 => "зима",
    >= 3 and <= 5 => "весна",
    >= 6 and <= 8 => "лето",
    >= 9 and <= 11 => "осень",
    _ => "ошибка"
};
Console.WriteLine(season);
