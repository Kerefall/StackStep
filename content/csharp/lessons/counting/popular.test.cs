await Check.Test("есть лидер", () => Check.Equal("пицца", Poll.Winner(["суши", "пицца", "пицца"])));
await Check.Test("один голос", () => Check.Equal("суп", Poll.Winner(["суп"])));
await Check.Test("равенство", () => Check.Equal("б", Poll.Winner(["б", "а", "а", "б"])));
await Check.Test("лидер в конце", () => Check.Equal("в", Poll.Winner(["а", "б", "в", "б", "в", "в"])));
