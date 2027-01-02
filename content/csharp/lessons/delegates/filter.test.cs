List<int> numbers = [1, 2, 3, 4];
await Check.Test("чётные", () => Check.Equal("2,4", string.Join(",", Tools.Filter(numbers, n => n % 2 == 0))));
await Check.Test("никто не подошёл", () => Check.Equal(0, Tools.Filter(numbers, n => n > 10).Count));
await Check.Test("длины слов", () => Check.Equal("3,5", string.Join(",", Tools.Map(new List<string> { "дом", "весна" }, s => s.Length))));
await Check.Test("числа в текст", () => Check.Equal("№1 №2 №3 №4", string.Join(" ", Tools.Map(numbers, n => $"№{n}"))));
