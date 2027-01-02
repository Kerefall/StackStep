int goal = int.Parse(Console.ReadLine()!);
int weekly = int.Parse(Console.ReadLine()!);
int saved = 0;
int weeks = 0;
while (saved < goal)
{
    saved += weekly;
    weeks++;
}

Console.WriteLine(weeks);
