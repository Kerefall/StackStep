Dictionary<string, int> prices = new() { ["чай"] = 90, ["сыр"] = 250 };
await Check.Test("два товара", () => Check.Equal(340, Shop.Total(prices, ["чай", "сыр"])));
await Check.Test("повторы", () => Check.Equal(180, Shop.Total(prices, ["чай", "чай"])));
await Check.Test("неизвестный товар", () => Check.Equal(250, Shop.Total(prices, ["икра", "сыр"])));
await Check.Test("пустая корзина", () => Check.Equal(0, Shop.Total(prices, [])));
