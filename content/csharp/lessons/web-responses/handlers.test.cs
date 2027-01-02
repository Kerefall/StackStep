using System.Text.Json;

var now = new DateTime(2027, 3, 1, 9, 0, 0);
DateTime At(int hour, int minute = 0) => new(2027, 3, 10, hour, minute, 0);

BookingApi Api()
{
    var store = new InMemoryBookingStore();
    return new(new BookingService(store), store);
}
JsonElement Json(ApiResult r) => JsonDocument.Parse(r.Body).RootElement;
var good = new BookingRequest("Аня", "Швейная", At(12), 60);

await Check.Test("Создание: 201 и запись", () =>
{
    var r = Api().Create(good, now);
    Check.Equal(201, r.Status);
    Check.Equal(1, Json(r).GetProperty("id").GetInt32());
    Check.Equal("Аня", Json(r).GetProperty("client").GetString());
});
await Check.Test("Неверная заявка: 400 и поля", () =>
{
    var r = Api().Create(new("", "Швейная", At(12), 60), now);
    Check.Equal(400, r.Status);
    Check.Equal("validation", Json(r).GetProperty("error").GetString());
    Check.Equal("client", Json(r).GetProperty("fields")[0].GetProperty("field").GetString());
});
await Check.Test("Занятое время: 409", () =>
{
    var api = Api();
    api.Create(good, now);
    var r = api.Create(good, now);
    Check.Equal(409, r.Status);
    Check.Equal("conflict", Json(r).GetProperty("error").GetString());
});
await Check.Test("Get: 200 и 404", () =>
{
    var api = Api();
    api.Create(good, now);
    Check.Equal(200, api.Get(1).Status);
    Check.Equal("Швейная", Json(api.Get(1)).GetProperty("room").GetString());
    Check.Equal(404, api.Get(2).Status);
    Check.Equal("not_found", Json(api.Get(2)).GetProperty("error").GetString());
});
await Check.Test("Delete: 204, потом 404", () =>
{
    var api = Api();
    api.Create(good, now);
    var r = api.Delete(1);
    Check.Equal(204, r.Status);
    Check.Equal("", r.Body);
    Check.Equal(404, api.Delete(1).Status);
    Check.Equal(404, api.Get(1).Status);
});
