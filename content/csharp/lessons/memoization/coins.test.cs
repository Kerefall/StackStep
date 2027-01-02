await Check.Test("жадность ошибается", () => Check.Equal(2, Coins.Min(6, [1, 3, 4])));
await Check.Test("жадность застревает", () => Check.Equal(2, Coins.Min(6, [4, 3])));
await Check.Test("нельзя", () => Check.Equal(-1, Coins.Min(3, [2])));
await Check.Test("ноль", () => Check.Equal(0, Coins.Min(0, [5])));
await Check.Test("десять тысяч", () => Check.Equal(1000, Coins.Min(10_000, [1, 7, 10])));
