var words = Console.ReadLine()!.Split(' ');
var lengths = words.Select(w => w.Length);
var longest = lengths.Max();
var result = words.Where(w => w.Length == longest).ToList();

words[0] = "ок";
longest = 2;

Console.WriteLine(string.Join(" ", result));
