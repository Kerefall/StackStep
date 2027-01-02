using System.Text.Json;

var now = new DateTime(2027, 3, 1, 9, 0, 0);

BookingRouter Router()
{
    var store = new InMemoryBookingStore();
    return new(new BookingApi(new BookingService(store), store));
}
string Body(string room, int hour, int day = 10) =>
    JsonSerializer.Serialize(new { client = "Аня", room, start = $"2027-03-{day}T{hour}:00:00", minutes = 60 });
JsonElement Json(ApiResult r) => JsonDocument.Parse(r.Body).RootElement;

await Check.Test("Создать, показать, отменить", () =>
{
    var app = Router();
    Check.Equal(201, app.Handle("POST", "/bookings", Body("Швейная", 12), now).Status);
    Check.Equal(200, app.Handle("GET", "/bookings/1", "", now).Status);
    Check.Equal(204, app.Handle("DELETE", "/bookings/1", "", now).Status);
    Check.Equal(404, app.Handle("GET", "/bookings/1", "", now).Status);
});
await Check.Test("Список с параметрами", () =>
{
    var app = Router();
    app.Handle("POST", "/bookings", Body("Швейная", 12), now);
    app.Handle("POST", "/bookings", Body("Столярная", 12), now);
    app.Handle("POST", "/bookings", Body("Швейная", 12, 11), now);
    var all = app.Handle("GET", "/bookings", "", now);
    Check.Equal(200, all.Status);
    Check.Equal(3, Json(all).GetProperty("total").GetInt32());
    var room = Uri.EscapeDataString("Швейная");
    Check.Equal(2, Json(app.Handle("GET", $"/bookings?room={room}", "", now)).GetProperty("total").GetInt32());
    Check.Equal(1, Json(app.Handle("GET", $"/bookings?room={room}&day=2027-03-11", "", now)).GetProperty("total").GetInt32());
    var page = Json(app.Handle("GET", "/bookings?page=2&size=2", "", now));
    Check.Equal(1, page.GetProperty("items").GetArrayLength());
    Check.Equal(10, Json(app.Handle("GET", "/bookings?page=abc", "", now)).GetProperty("size").GetInt32());
});
await Check.Test("Плохой день: 400", () =>
{
    var r = Router().Handle("GET", "/bookings?day=завтра", "", now);
    Check.Equal(400, r.Status);
    Check.Equal("bad_query", Json(r).GetProperty("error").GetString());
});
await Check.Test("Неизвестные адреса: 404", () =>
{
    foreach (var url in new[] { "/", "/rooms", "/bookings/abc", "/bookings/1/extra" })
        Check.Equal(404, Router().Handle("GET", url, "", now).Status);
});
await Check.Test("Неподходящий метод: 405", () =>
{
    Check.Equal(405, Router().Handle("PUT", "/bookings", "", now).Status);
    var r = Router().Handle("POST", "/bookings/1", "", now);
    Check.Equal(405, r.Status);
    Check.Equal("method_not_allowed", Json(r).GetProperty("error").GetString());
});
