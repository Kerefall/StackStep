List<string> all = ["20270301_AddAuthor", "20270101_Init", "20270210_AddPrice"];
await Check.Test("пустая база", () => Check.Equal("20270101_Init,20270210_AddPrice,20270301_AddAuthor", string.Join(",", Migrator.Pending(all, []))));
await Check.Test("часть применена", () => Check.Equal("20270210_AddPrice,20270301_AddAuthor", string.Join(",", Migrator.Pending(all, ["20270101_Init"]))));
await Check.Test("всё применено", () => Check.Equal(0, Migrator.Pending(all, all).Count));
await Check.Test("база новее", () => Check.Throws<InvalidOperationException>(() => { Migrator.Pending(["20270101_Init"], ["20270101_Init", "20280101_Future"]); }));
