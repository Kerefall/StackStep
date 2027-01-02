await Check.Test("пробелы и регистр", () => Check.Equal("red_fox", Nick.Clean("  Red Fox ")));
await Check.Test("уже чистый", () => Check.Equal("kot", Nick.Clean("kot")));
await Check.Test("пустой", () => Check.Equal("гость", Nick.Clean("")));
await Check.Test("одни пробелы", () => Check.Equal("гость", Nick.Clean("   ")));
