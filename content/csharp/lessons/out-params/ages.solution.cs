int n = int.Parse(Console.ReadLine()!);
int sum = 0;
int skipped = 0;
for (int i = 0; i < n; i++)
{
    string line = Console.ReadLine()!;
    if (int.TryParse(line, out int value))
    {
        sum += value;
    }
    else
    {
        skipped++;
    }
}
Console.WriteLine($"Сумма: {sum}");
Console.WriteLine($"Пропущено: {skipped}");
