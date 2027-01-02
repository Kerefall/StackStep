int order = int.Parse(Console.ReadLine()!);
if (order >= 3000)
{
    Console.WriteLine(0);
}
else if (order >= 1000)
{
    Console.WriteLine(150);
}
else
{
    Console.WriteLine(300);
}
