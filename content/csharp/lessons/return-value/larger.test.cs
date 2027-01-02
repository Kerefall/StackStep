await Check.Test("больше второе", () => Check.Equal(9, Prices.Max(3, 9)));
await Check.Test("больше первое", () => Check.Equal(10, Prices.Max(10, 2)));
await Check.Test("равные", () => Check.Equal(4, Prices.Max(4, 4)));
await Check.Test("отрицательные", () => Check.Equal(-1, Prices.Max(-5, -1)));
