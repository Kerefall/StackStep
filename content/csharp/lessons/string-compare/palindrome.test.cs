await Check.Test("фраза", () => Check.True(Text.IsPalindrome("А роза упала на лапу Азора"), "это палиндром"));
await Check.Test("обычное слово", () => Check.True(!Text.IsPalindrome("привет"), "это не палиндром"));
await Check.Test("края совпали, середина нет", () => Check.True(!Text.IsPalindrome("абва"), "это не палиндром"));
await Check.Test("пустая строка", () => Check.True(Text.IsPalindrome(""), "пустая строка — палиндром"));
