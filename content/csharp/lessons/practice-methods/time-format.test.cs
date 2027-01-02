await Check.Test("одна цифра", () => Check.Equal("07", Timer24.TwoDigits(7)));
await Check.Test("две цифры", () => Check.Equal("12", Timer24.TwoDigits(12)));
await Check.Test("125 секунд", () => Check.Equal("02:05", Timer24.Format(125)));
await Check.Test("ноль", () => Check.Equal("00:00", Timer24.Format(0)));
await Check.Test("максимум", () => Check.Equal("99:59", Timer24.Format(5999)));
