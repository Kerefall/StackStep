var now = new DateTime(2027, 3, 1, 9, 0, 0);
DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

BookingRequest R(DateTime start, int minutes = 60, string client = "Аня", string room = "Швейная") => new(client, room, start, minutes);

await Check.Test("Свободное время", () =>
{
    var store = new InMemoryBookingStore();
    var result = new BookingService(store).Create(R(At(12), client: "  Аня  "), now);
    Check.Equal(1, result.Booking?.Id);
    Check.Equal("Аня", result.Booking?.Client);
    Check.True(!result.Conflict && result.Errors.Count == 0, "ни ошибок, ни конфликта");
    Check.Equal(1, store.All().Count);
});
await Check.Test("Ошибки в заявке", () =>
{
    var store = new InMemoryBookingStore();
    var result = new BookingService(store).Create(R(At(12), 45, ""), now);
    Check.Equal(2, result.Errors.Count);
    Check.True(result.Booking is null && !result.Conflict, "записи и конфликта нет");
    Check.Equal(0, store.All().Count);
});
await Check.Test("Занятое время", () =>
{
    var store = new InMemoryBookingStore();
    var service = new BookingService(store);
    service.Create(R(At(12)), now);
    var result = service.Create(R(At(12, 30), client: "Боря"), now);
    Check.True(result.Conflict && result.Booking is null && result.Errors.Count == 0, "нужен конфликт");
    Check.Equal(1, store.All().Count);
});
await Check.Test("Встык и в другой мастерской можно", () =>
{
    var service = new BookingService(new InMemoryBookingStore());
    service.Create(R(At(12)), now);
    Check.True(service.Create(R(At(13)), now).Booking is not null, "после 13:00 свободно");
    Check.True(service.Create(R(At(11)), now).Booking is not null, "до 12:00 свободно");
    Check.True(service.Create(R(At(12), room: "Столярная"), now).Booking is not null, "другая мастерская свободна");
});
