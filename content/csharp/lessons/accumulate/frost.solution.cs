int n = int.Parse(Console.ReadLine()!);
int frosty = 0;
int max = int.MinValue;

for (int i = 0; i < n; i++)
{
    int t = int.Parse(Console.ReadLine()!);
    if (t < 0)
    {
        frosty++;
    }
    if (t > max)
    {
        max = t;
    }
}
Console.WriteLine($"Морозных: {frosty}");
Console.WriteLine($"Максимум: {max}");
