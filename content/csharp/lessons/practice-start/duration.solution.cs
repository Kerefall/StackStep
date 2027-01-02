string title = Console.ReadLine()!;
int start = int.Parse(Console.ReadLine()!);
int hours = int.Parse(Console.ReadLine()!);
Console.WriteLine($"Экскурсия «{title}»");
Console.WriteLine($"Начало: {start}:00");
Console.WriteLine($"Конец: {start + hours}:00");
