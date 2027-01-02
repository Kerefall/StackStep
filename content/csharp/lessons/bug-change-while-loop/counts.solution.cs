var counts = new Dictionary<string, int>();
foreach (var word in Console.ReadLine()!.Split(' '))
{
    counts[word] = counts.GetValueOrDefault(word) + 1;
}
foreach (var word in counts.Keys.OrderBy(w => w, StringComparer.Ordinal))
{
    Console.WriteLine($"{word}: {counts[word]}");
}
