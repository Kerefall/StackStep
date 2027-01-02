await Check.Test("три группы", () => Check.Equal("a3b1c2", Zip.Pack("aaabcc")));
await Check.Test("пустая строка", () => Check.Equal("", Zip.Pack("")));
await Check.Test("один символ", () => Check.Equal("x1", Zip.Pack("x")));
await Check.Test("группа повторяется", () => Check.Equal("a2b1a2", Zip.Pack("aabaa")));
await Check.Test("длинная группа", () => Check.Equal("z12", Zip.Pack("zzzzzzzzzzzz")));
