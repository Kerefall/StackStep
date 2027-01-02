int number = int.Parse(Console.ReadLine()!);
int sum = 0;
while (number > 9)
{
    sum += number % 10;
    number /= 10;
}
Console.WriteLine(sum);
