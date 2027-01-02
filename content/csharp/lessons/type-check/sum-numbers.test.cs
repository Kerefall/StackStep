await Check.Test("смесь", () => Check.Equal(3, Mixed.Sum([1, "2", "три", 4.5])));
await Check.Test("только числа", () => Check.Equal(6, Mixed.Sum([1, 2, 3])));
await Check.Test("только строки", () => Check.Equal(5, Mixed.Sum(["10", "-5", ""])));
await Check.Test("ничего подходящего", () => Check.Equal(0, Mixed.Sum([true, 'x'])));
