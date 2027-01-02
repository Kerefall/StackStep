string Show(IEnumerable<List<int>> b) => string.Join("|", b.Select(x => string.Join(",", x)));
await Check.Test("чётные", () => Check.Equal("0,2,4,6", string.Join(",", Seq.Evens().Take(4))));
await Check.Test("с остатком", () => Check.Equal("1,2|3,4|5", Show(Seq.Batch([1, 2, 3, 4, 5], 2))));
await Check.Test("без остатка", () => Check.Equal("1,2|3,4", Show(Seq.Batch([1, 2, 3, 4], 2))));
await Check.Test("пусто", () => Check.Equal(0, Seq.Batch([], 3).Count()));
await Check.Test("из бесконечной", () => Check.Equal("0,2,4|6,8,10", Show(Seq.Batch(Seq.Evens(), 3).Take(2))));
