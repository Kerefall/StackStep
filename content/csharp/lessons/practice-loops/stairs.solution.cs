int n = int.Parse(Console.ReadLine()!);
for (int row = 1; row <= n; row++)
{
    for (int i = 0; i < row; i++)
    {
        Console.Write("#");
    }
    Console.WriteLine();
}
