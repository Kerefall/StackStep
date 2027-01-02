await Check.Test("молоко", () => Check.Equal(3, Letters.CountVowels("молоко")));
await Check.Test("нет гласных", () => Check.Equal(0, Letters.CountVowels("взв")));
await Check.Test("пустая строка", () => Check.Equal(0, Letters.CountVowels("")));
await Check.Test("с пробелами и ё", () => Check.Equal(5, Letters.CountVowels("ёлка и эхо")));
