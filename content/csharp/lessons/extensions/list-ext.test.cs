await Check.Test("склейка", () => Check.Equal("1-2-3", new List<int> { 1, 2, 3 }.JoinWith("-")));
await Check.Test("после LINQ", () => Check.Equal("4 6", new[] { 2, 3 }.Select(x => x * 2).JoinWith(" ")));
await Check.Test("второй есть", () => Check.Equal("б", new List<string> { "а", "б" }.SecondOrDefault("нет")));
await Check.Test("второго нет", () => Check.Equal("нет", new List<string> { "а" }.SecondOrDefault("нет")));
