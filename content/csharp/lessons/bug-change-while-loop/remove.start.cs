var tasks = new List<string>(Console.ReadLine()!.Split(' '));
foreach (var task in tasks)
{
    if (task.StartsWith('-'))
    {
        tasks.Remove(task);
    }
}
Console.WriteLine(string.Join(" ", tasks));
