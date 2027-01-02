var now = new DateTime(2027, 3, 1, 9, 0, 0);

var good = """{"client":"Аня","room":"Швейная","start":"2027-03-10T12:00:00","minutes":60}""";

await Check.Test("Сбой даёт 500 без подробностей", () =>
{
    var store = new BrokenStore();
    var r = new BookingApi(new BookingService(store), store).Post(good, now);
    Check.Equal(500, r.Status);
    Check.True(r.Body.Contains("internal"), "нужен код internal");
    Check.True(!r.Body.Contains("qwerty"), "в ответ попал текст исключения");
});
await Check.Test("Обычные ответы не изменились", () =>
{
    var store = new InMemoryBookingStore();
    var api = new BookingApi(new BookingService(store), store);
    Check.Equal(400, api.Post("{", now).Status);
    Check.Equal(201, api.Post(good, now).Status);
    Check.Equal(409, api.Post(good, now).Status);
});

class BrokenStore : IBookingStore
{
    static Exception Fail() => new InvalidOperationException("нет связи с базой, пароль qwerty");
    public Booking Add(Booking booking) => throw Fail();
    public Booking? Find(int id) => throw Fail();
    public IReadOnlyList<Booking> All() => throw Fail();
    public bool Remove(int id) => throw Fail();
}
