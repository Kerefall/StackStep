DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

Booking B(int id, DateTime start, string room = "Швейная") => new(id, "x", room, start, 60);
string Ids(BookingPage p) => string.Join(",", p.Items.Select(b => b.Id));
Booking[] all =
[
    B(1, At(15)), B(2, At(10), "Столярная"), B(3, At(12)),
    B(4, At(12).AddDays(1)), B(5, At(12), "Гончарная"),
];
var day = new DateOnly(2027, 3, 10);

await Check.Test("Без отбора: по времени, затем по номеру", () =>
{
    var p = BookingQuery.Run(all, null, null, 1, 10);
    Check.Equal("2,3,5,1,4", Ids(p));
    Check.Equal(5, p.Total);
});
await Check.Test("Отбор по мастерской и дню", () =>
{
    Check.Equal("3,1,4", Ids(BookingQuery.Run(all, "Швейная", null, 1, 10)));
    Check.Equal("2,3,5,1", Ids(BookingQuery.Run(all, null, day, 1, 10)));
    var p = BookingQuery.Run(all, "Швейная", day, 1, 10);
    Check.Equal("3,1", Ids(p));
    Check.Equal(2, p.Total);
});
await Check.Test("Страницы", () =>
{
    Check.Equal("2,3", Ids(BookingQuery.Run(all, null, null, 1, 2)));
    Check.Equal("5,1", Ids(BookingQuery.Run(all, null, null, 2, 2)));
    var last = BookingQuery.Run(all, null, null, 3, 2);
    Check.Equal("4", Ids(last));
    Check.Equal(5, last.Total);
});
await Check.Test("За последней страницей пусто", () =>
{
    Check.Equal("", Ids(BookingQuery.Run(all, null, null, 4, 2)));
    var far = BookingQuery.Run(all, null, null, int.MaxValue, 50);
    Check.Equal("", Ids(far));
    Check.Equal(5, far.Total);
});
await Check.Test("Странные page и size исправляются", () =>
{
    var p = BookingQuery.Run(all, null, null, 0, 0);
    Check.Equal(1, p.Page);
    Check.Equal(10, p.Size);
    Check.Equal(1, BookingQuery.Run(all, null, null, -5, 3).Page);
    Check.Equal(50, BookingQuery.Run(all, null, null, 1, 1000).Size);
    Check.Equal(10, BookingQuery.Run(all, null, null, 1, -1).Size);
});
