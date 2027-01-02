Console.WriteLine("Начинаем");
Brew();
Console.WriteLine("Завтрак готов");

async Task Brew()
{
    await Task.Delay(50);
    Console.WriteLine("Кофе сварен");
}
