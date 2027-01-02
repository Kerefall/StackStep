using System.Globalization;
CultureInfo.CurrentCulture = CultureInfo.InvariantCulture;

decimal bill = decimal.Parse(Console.ReadLine()!);
int guests = int.Parse(Console.ReadLine()!);
decimal share = bill * 1.1m / guests;
Console.WriteLine($"{share:F2}");
