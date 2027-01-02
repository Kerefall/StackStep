var index = Index.Build(["арбуз", "банан", "ананас"]);
await Check.Test("число букв", () => Check.Equal(2, index.Count));
await Check.Test("слова на а", () => Check.Equal("арбуз,ананас", string.Join(",", index['а'])));
await Check.Test("слова на б", () => Check.Equal("банан", string.Join(",", index['б'])));
await Check.Test("пустой массив", () => Check.Equal(0, Index.Build([]).Count));
