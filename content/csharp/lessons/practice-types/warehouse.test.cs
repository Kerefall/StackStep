await Check.Test("приход", () =>
{
    var w = new Warehouse();
    Check.True(w.Apply(new Operation(Kind.In, "болт", 10)), "приход всегда успешен");
    w.Apply(new Operation(Kind.In, "болт", 5));
    Check.Equal(15, w.Left("болт"));
});
await Check.Test("расход", () =>
{
    var w = new Warehouse();
    w.Apply(new Operation(Kind.In, "болт", 10));
    Check.True(w.Apply(new Operation(Kind.Out, "болт", 10)), "товара хватает");
    Check.Equal(0, w.Left("болт"));
});
await Check.Test("не хватает", () =>
{
    var w = new Warehouse();
    w.Apply(new Operation(Kind.In, "гайка", 3));
    Check.True(!w.Apply(new Operation(Kind.Out, "гайка", 4)), "товара не хватает");
    Check.Equal(3, w.Left("гайка"));
});
await Check.Test("неизвестный товар", () =>
{
    var w = new Warehouse();
    Check.Equal(0, w.Left("винт"));
    Check.True(!w.Apply(new Operation(Kind.Out, "винт", 1)), "товара нет");
});
