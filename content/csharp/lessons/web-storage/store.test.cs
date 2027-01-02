DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

Booking New(string client) => new(0, client, "Швейная", At(12), 60);

await Check.Test("Add выдаёт номера по порядку", () =>
{
    IBookingStore store = new InMemoryBookingStore();
    Check.Equal(1, store.Add(New("Аня")).Id);
    Check.Equal(2, store.Add(New("Боря")).Id);
});
await Check.Test("Find находит и не находит", () =>
{
    IBookingStore store = new InMemoryBookingStore();
    store.Add(New("Аня"));
    Check.Equal("Аня", store.Find(1)?.Client);
    Check.True(store.Find(2) is null && store.Find(0) is null, "чужой номер даёт null");
});
await Check.Test("Remove удаляет один раз", () =>
{
    IBookingStore store = new InMemoryBookingStore();
    store.Add(New("Аня"));
    Check.True(store.Remove(1), "первое удаление");
    Check.True(!store.Remove(1), "повторное удаление");
    Check.True(store.Find(1) is null, "запись всё ещё на месте");
});
await Check.Test("Номера не повторяются", () =>
{
    IBookingStore store = new InMemoryBookingStore();
    store.Add(New("a")); store.Add(New("b")); store.Add(New("c"));
    store.Remove(3); store.Remove(1);
    Check.Equal(4, store.Add(New("d")).Id);
    Check.Equal("2,4", string.Join(",", store.All().Select(b => b.Id)));
});
await Check.Test("All отдаёт копию", () =>
{
    IBookingStore store = new InMemoryBookingStore();
    store.Add(New("Аня"));
    var before = store.All();
    store.Add(New("Боря"));
    Check.Equal(1, before.Count);
    Check.Equal(2, store.All().Count);
});
