Db Make(int n) => new(
    Enumerable.Range(1, n).Select(i => new Customer(i, $"К{i}")).ToList(),
    Enumerable.Range(1, n * 2).Select(i => new Order(i, i % n + 1)).ToList());
await Check.Test("строки верны", () => Check.Equal("№1 К2|№2 К1|№3 К2|№4 К1", string.Join("|", Report.Lines(Make(2)))));
await Check.Test("два запроса", () =>
{
    var db = Make(50);
    Report.Lines(db);
    Check.True(db.Queries <= 2, $"запросов: {db.Queries}, а должно быть не больше 2");
});
await Check.Test("один заказ", () => Check.Equal(2, Report.Lines(Make(1)).Count));
