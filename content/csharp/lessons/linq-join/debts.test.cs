List<Reader> readers = [new(1, "Юна"), new(2, "Арк")];
await Check.Test("соединение и порядок", () => Check.Equal("Арк — Мы|Юна — Вий|Юна — Нос",
    string.Join("|", Library.Taken(readers, [new(1, "Нос"), new(2, "Мы"), new(1, "Вий")]))));
await Check.Test("неизвестный читатель", () => Check.Equal(0, Library.Taken(readers, [new(7, "Мы")]).Count));
await Check.Test("без выдач", () => Check.Equal(0, Library.Taken(readers, []).Count));
