int count = 0;
while (true)
{
    string item = Console.ReadLine()!;
    if (item == "стоп")
    {
        break;
    }
    if (item == "")
    {
        continue;
    }
    count++;
    Console.WriteLine($"{count}. {item}");
}
Console.WriteLine($"Всего: {count}");
