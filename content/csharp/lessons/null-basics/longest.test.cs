await Check.Test("обычные слова", () => Check.Equal("облако", Words.Longest(["дом", "облако", "лес"])));
await Check.Test("есть null", () => Check.Equal("дом", Words.Longest([null, "дом", null])));
await Check.Test("равная длина", () => Check.Equal("лес", Words.Longest(["лес", "дом"])));
await Check.Test("слов нет", () => Check.True(Words.Longest([]) == null, "ожидался null"));
await Check.Test("одни null", () => Check.True(Words.Longest([null, null]) == null, "ожидался null"));
