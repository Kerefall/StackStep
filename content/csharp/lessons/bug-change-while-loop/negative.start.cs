var numbers = Console.ReadLine()!.Split(' ').Select(int.Parse).ToList();
for (int i = 0; i < numbers.Count; i++)
{
    if (numbers[i] < 0)
    {
        numbers.RemoveAt(i);
    }
}
Console.WriteLine(string.Join(" ", numbers));
