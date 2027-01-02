await Check.Test("перекос", () => Check.Equal(("RU", 75), Partitions.Hottest(["RU", "KZ", "RU", "RU"])));
await Check.Test("равномерно", () => Check.Equal(("a", 33), Partitions.Hottest(["c", "b", "a"])));
await Check.Test("одна запись", () => Check.Equal(("x", 100), Partitions.Hottest(["x"])));
