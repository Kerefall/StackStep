var dto = new Order(15, [new("чай", 120.5m, 2), new("мёд", 300, 1)], null, "скидку не давать").ToDto();
await Check.Test("номер", () => Check.Equal("З-0015", dto.Number));
await Check.Test("сумма", () => Check.Equal(541m, dto.Total));
await Check.Test("товары", () => Check.Equal("чай,мёд", string.Join(",", dto.Items)));
await Check.Test("нет комментария", () => Check.Equal("", dto.Comment));
await Check.Test("есть комментарий", () => Check.Equal("до двери", new Order(1, [], "до двери", "").ToDto().Comment));
await Check.Test("пустой заказ", () => Check.Equal(0m, new Order(1, [], null, "").ToDto().Total));
