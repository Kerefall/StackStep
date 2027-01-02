string cs = "Host=localhost; Port = 5432;password=a=b;Database=shop";
await Check.Test("обычный ключ", () => Check.Equal("localhost", Connection.Get(cs, "host") ?? "нет"));
await Check.Test("пробелы", () => Check.Equal("5432", Connection.Get(cs, "Port") ?? "нет"));
await Check.Test("знак равно в значении", () => Check.Equal("a=b", Connection.Get(cs, "Password") ?? "нет"));
await Check.Test("нет ключа", () => Check.True(Connection.Get(cs, "User") == null, "ожидался null"));
await Check.Test("пароль скрыт", () => Check.Equal("Host=localhost; Port = 5432;password=***;Database=shop", Connection.Safe(cs)));
await Check.Test("без пароля", () => Check.Equal("Host=x", Connection.Safe("Host=x")));
