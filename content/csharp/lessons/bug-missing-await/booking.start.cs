int free = int.Parse(Console.ReadLine()!);
try
{
    var booking = Book(free);
    Console.WriteLine("Забронировано");
}
catch (InvalidOperationException e)
{
    Console.WriteLine(e.Message);
}

async Task Book(int seats)
{
    await Task.Delay(20);
    if (seats == 0)
    {
        throw new InvalidOperationException("Мест нет");
    }
}
