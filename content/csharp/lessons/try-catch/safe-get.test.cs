await Check.Test("деление", () => Check.Equal("3", Calc.Run("12 / 4")));
await Check.Test("вычитание", () => Check.Equal("-2", Calc.Run("3 - 5")));
await Check.Test("умножение", () => Check.Equal("42", Calc.Run("6 * 7")));
await Check.Test("сложение", () => Check.Equal("10", Calc.Run("9 + 1")));
await Check.Test("на ноль", () => Check.Equal("деление на ноль", Calc.Run("5 / 0")));
await Check.Test("не число", () => Check.Equal("не число", Calc.Run("пять + 1")));
