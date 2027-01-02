await Check.Test("1234", () => Check.Equal(10, Digits.Sum(1234)));
await Check.Test("одна цифра", () => Check.Equal(7, Digits.Sum(7)));
await Check.Test("ноль", () => Check.Equal(0, Digits.Sum(0)));
await Check.Test("нули внутри", () => Check.Equal(3, Digits.Sum(100020)));
