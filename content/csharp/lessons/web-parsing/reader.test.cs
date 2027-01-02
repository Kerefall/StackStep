var now = new DateTime(2027, 3, 1, 9, 0, 0);

BookingApi Api()
{
    var store = new InMemoryBookingStore();
    return new(new BookingService(store), store);
}
var good = """{"client":"Аня","room":"Швейная","start":"2027-03-10T12:00:00","minutes":60}""";

await Check.Test("Правильное тело: 201", () => Check.Equal(201, Api().Post(good, now).Status));
await Check.Test("TryRead читает поля", () =>
{
    Check.True(RequestReader.TryRead(good, out var r), "нужен true");
    Check.Equal("Аня", r!.Client);
    Check.Equal(new DateTime(2027, 3, 10, 12, 0, 0), r.Start);
    Check.Equal(60, r.Minutes);
});
await Check.Test("Не JSON и неверные типы", () =>
{
    foreach (var body in new[] { "", "привет", "{", "[]", "null", """{"start":"завтра"}""", """{"minutes":"час"}""" })
    {
        Check.True(!RequestReader.TryRead(body, out _), $"«{body}» не должно разбираться");
        var r = Api().Post(body, now);
        Check.Equal(400, r.Status);
        Check.True(r.Body.Contains("bad_json"), "нужен код bad_json");
    }
});
await Check.Test("Пустой объект: ошибки полей", () =>
{
    var r = Api().Post("{}", now);
    Check.Equal(400, r.Status);
    Check.True(r.Body.Contains("validation"), "это уже проверка заявки");
});
await Check.Test("Занятое время: 409", () =>
{
    var api = Api();
    api.Post(good, now);
    Check.Equal(409, api.Post(good, now).Status);
});
