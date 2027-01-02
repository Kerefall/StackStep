var prices = Console.ReadLine()!.Split(' ').Select(int.Parse).ToList();
int total = 0;

prices.ForEach(async price =>
{
    total += await Convert(price);
});

Console.WriteLine($"Итого: {total}");

async Task<int> Convert(int price)
{
    await Task.Delay(20);
    return price * 90;
}
