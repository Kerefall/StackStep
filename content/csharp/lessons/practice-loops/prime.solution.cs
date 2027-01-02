int n = int.Parse(Console.ReadLine()!);
bool isPrime = n > 1;
for (int d = 2; d < n; d++)
{
    if (n % d == 0)
    {
        isPrime = false;
        break;
    }
}
Console.WriteLine(isPrime ? "простое" : "не простое");
