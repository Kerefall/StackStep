Dictionary<string, List<string>> map = new()
{
    ["А"] = ["Б", "Д"],
    ["Б"] = ["А", "В"],
    ["В"] = ["Б", "Г"],
    ["Г"] = ["В", "Д"],
    ["Д"] = ["А", "Г"],
    ["Я"] = []
};
await Check.Test("короткий путь", () => Check.Equal("А,Д,Г", string.Join(",", Metro.Path(map, "А", "Г"))));
await Check.Test("соседи", () => Check.Equal("В,Б", string.Join(",", Metro.Path(map, "В", "Б"))));
await Check.Test("та же станция", () => Check.Equal("Б", string.Join(",", Metro.Path(map, "Б", "Б"))));
await Check.Test("пути нет", () => Check.Equal(0, Metro.Path(map, "А", "Я").Count));
