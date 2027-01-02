PrintSign("Бар", 4);
PrintSign("Кухня", 6);

void PrintSign(string text, int width)
{
    PrintDashes(width);
    Console.WriteLine(text);
    PrintDashes(width);
}

void PrintDashes(int count)
{
    for (int i = 0; i < count; i++)
    {
        Console.Write("-");
    }
    Console.WriteLine();
}
