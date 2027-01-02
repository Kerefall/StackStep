int year = int.Parse(Console.ReadLine()!);
bool isLeap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
if (isLeap)
{
    Console.WriteLine("да");
}
else
{
    Console.WriteLine("нет");
}
