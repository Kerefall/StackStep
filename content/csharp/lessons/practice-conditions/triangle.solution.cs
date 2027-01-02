int a = int.Parse(Console.ReadLine()!);
int b = int.Parse(Console.ReadLine()!);
int c = int.Parse(Console.ReadLine()!);

if (a + b <= c || a + c <= b || b + c <= a)
{
    Console.WriteLine("нельзя");
}
else if (a == b && b == c)
{
    Console.WriteLine("равносторонний");
}
else if (a == b || b == c || a == c)
{
    Console.WriteLine("равнобедренный");
}
else
{
    Console.WriteLine("разносторонний");
}
