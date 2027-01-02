var limits = new[] { 10, 20, 30 };
var checks = new List<Func<int, bool>>();
for (int i = 0; i < limits.Length; i++)
{
    int limit = limits[i];
    checks.Add(price => price <= limit);
}

int price = int.Parse(Console.ReadLine()!);
Console.WriteLine(checks.Count(check => check(price)));
