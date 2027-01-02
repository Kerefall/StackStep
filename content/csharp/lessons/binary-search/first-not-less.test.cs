int[] s = [38, 40, 42, 46];
await Check.Test("точный", () => Check.Equal(1, Sizes.FirstFit(s, 40)));
await Check.Test("между", () => Check.Equal(3, Sizes.FirstFit(s, 43)));
await Check.Test("меньше всех", () => Check.Equal(0, Sizes.FirstFit(s, 10)));
await Check.Test("слишком большой", () => Check.Equal(-1, Sizes.FirstFit(s, 50)));
await Check.Test("пусто", () => Check.Equal(-1, Sizes.FirstFit([], 1)));
