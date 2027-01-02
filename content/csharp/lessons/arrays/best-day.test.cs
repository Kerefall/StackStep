await Check.Test("середина", () => Check.Equal(2, Week.BestDay([5200, 8100, 3900])));
await Check.Test("один день", () => Check.Equal(1, Week.BestDay([10])));
await Check.Test("последний", () => Check.Equal(4, Week.BestDay([1, 2, 3, 4])));
await Check.Test("одинаковые максимумы", () => Check.Equal(2, Week.BestDay([1, 7, 7, 0])));
