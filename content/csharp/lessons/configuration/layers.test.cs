var merged = Config.Merge([
    new() { ["Shop:PageSize"] = "20", ["Shop:Currency"] = "RUB" },
    new() { ["Shop:PageSize"] = "30" },
    new() { ["SHOP__PAGESIZE"] = "50" }
]);
await Check.Test("последний слой побеждает", () => Check.Equal("50", merged["Shop:PageSize"]));
await Check.Test("остальное сохранилось", () => Check.Equal("RUB", merged["shop:currency"]));
await Check.Test("ключи не раздвоились", () => Check.Equal(2, merged.Count));
await Check.Test("нет слоёв", () => Check.Equal(0, Config.Merge([]).Count));
