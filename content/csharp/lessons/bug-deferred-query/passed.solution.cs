var scores = new List<int> { 90, 40, 75 };
var passed = scores.Where(s => s >= 60).ToList();

int extra = int.Parse(Console.ReadLine()!);
scores.Add(extra);

Console.WriteLine($"До пересдачи: {passed.Count}");
Console.WriteLine($"Всего оценок: {scores.Count}");
