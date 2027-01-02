var prices = Console.ReadLine()!.Split(' ').Select(int.Parse).ToList();
int total = 0;

foreach (var price in prices)
{
    total += await Convert(price);
}

Console.WriteLine($"Итого: {total}");

async Task<int> Convert(int price)
{
    await Task.Delay(20);
    return price * 90;
}
