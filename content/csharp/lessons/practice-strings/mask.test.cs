await Check.Test("с пробелами", () => Check.Equal("************4444", Receipt.Mask("1111 2222 3333 4444")));
await Check.Test("короткий", () => Check.Equal("123", Receipt.Mask("123")));
await Check.Test("ровно четыре", () => Check.Equal("9876", Receipt.Mask("9876")));
await Check.Test("пять цифр", () => Check.Equal("*2345", Receipt.Mask("12345")));
