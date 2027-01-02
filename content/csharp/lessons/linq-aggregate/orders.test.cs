List<Order> orders = [new("Ева", 500, true), new("Ким", 12000, false), new("Ося", 700, true)];
await Check.Test("выручка", () => Check.Equal(1200, Day.Revenue(orders)));
await Check.Test("крупный есть", () => Check.True(Day.HasBig(orders), "есть заказ на 12000"));
await Check.Test("ровно 10000 — не крупный", () => Check.True(!Day.HasBig([new("Ян", 10000, true)]), "нужно строго больше"));
await Check.Test("кто купил больше", () => Check.Equal("Ким", Day.LargestBuyer(orders)));
await Check.Test("пустой день", () =>
{
    Check.Equal(0, Day.Revenue([]));
    Check.True(Day.LargestBuyer([]) == null, "ожидался null");
});
