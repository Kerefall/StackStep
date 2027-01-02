string Show<T>(List<T> items) => string.Join(",", items);
await Check.Test("числа", () => Check.Equal("1,2,3,4,5", Show(Lists.Interleave([1, 3, 5], [2, 4]))));
await Check.Test("строки", () => Check.Equal("а,б,в,г", Show(Lists.Interleave(["а"], ["б", "в", "г"]))));
await Check.Test("первый пуст", () => Check.Equal("7", Show(Lists.Interleave<int>([], [7]))));
await Check.Test("оба пусты", () => Check.Equal(0, Lists.Interleave<int>([], []).Count));
