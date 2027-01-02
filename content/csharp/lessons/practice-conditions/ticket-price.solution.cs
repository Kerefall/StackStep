int age = int.Parse(Console.ReadLine()!);
int hour = int.Parse(Console.ReadLine()!);
int price = 400;
if (age < 12)
{
    price = price / 2;
}
if (hour < 12)
{
    price -= 50;
}
Console.WriteLine(price);
