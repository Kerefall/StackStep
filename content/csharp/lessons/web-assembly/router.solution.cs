using System.Text.Json;

record Booking(int Id, string Client, string Room, DateTime Start, int Minutes)
{
    public DateTime End => Start.AddMinutes(Minutes);
}

static class Studio
{
    public static readonly string[] Rooms = ["Гончарная", "Столярная", "Швейная"];

    public static bool HasRoom(string? room) => room is not null && Rooms.Contains(room);
}

record BookingRequest(string? Client, string? Room, DateTime Start, int Minutes);

record FieldError(string Field, string Message);

static class BookingValidator
{
    public static List<FieldError> Validate(BookingRequest request, DateTime now)
    {
        var errors = new List<FieldError>();

        var client = request.Client?.Trim() ?? "";
        if (client.Length == 0) errors.Add(new("client", "Укажите имя"));
        else if (client.Length > 50) errors.Add(new("client", "Имя длиннее 50 символов"));

        if (!Studio.HasRoom(request.Room)) errors.Add(new("room", "Такой мастерской нет"));

        var goodLength = request.Minutes is >= 30 and <= 180 && request.Minutes % 30 == 0;
        if (!goodLength) errors.Add(new("minutes", "От 30 до 180 минут с шагом 30"));

        if (request.Start <= now) errors.Add(new("start", "Это время уже прошло"));
        else if (request.Start.TimeOfDay < TimeSpan.FromHours(10)
            || goodLength && request.Start.AddMinutes(request.Minutes) > request.Start.Date.AddHours(21))
            errors.Add(new("start", "Мастерские работают с 10:00 до 21:00"));

        return errors;
    }
}

interface IBookingStore
{
    Booking Add(Booking booking);   // выдаёт номер и сохраняет
    Booking? Find(int id);
    IReadOnlyList<Booking> All();   // по возрастанию номера
    bool Remove(int id);            // false, если такой записи нет
}

class InMemoryBookingStore : IBookingStore
{
    private readonly Dictionary<int, Booking> _items = new();
    private int _lastId;

    public Booking Add(Booking booking)
    {
        var saved = booking with { Id = ++_lastId };
        _items[saved.Id] = saved;
        return saved;
    }

    public Booking? Find(int id) => _items.GetValueOrDefault(id);

    public IReadOnlyList<Booking> All() => _items.Values.OrderBy(b => b.Id).ToList();

    public bool Remove(int id) => _items.Remove(id);
}

static class Schedule
{
    public static bool Overlaps(Booking a, Booking b) =>
        a.Room == b.Room && a.Start < b.End && b.Start < a.End;
}

record CreateResult(Booking? Booking, IReadOnlyList<FieldError> Errors, bool Conflict);

class BookingService(IBookingStore store)
{
    public CreateResult Create(BookingRequest request, DateTime now)
    {
        var errors = BookingValidator.Validate(request, now);
        if (errors.Count > 0) return new(null, errors, false);

        var booking = new Booking(0, request.Client!.Trim(), request.Room!, request.Start, request.Minutes);
        if (store.All().Any(other => Schedule.Overlaps(booking, other))) return new(null, errors, true);

        return new(store.Add(booking), errors, false);
    }
}

record ApiResult(int Status, string Body)
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    public static ApiResult Json(int status, object value) =>
        new(status, JsonSerializer.Serialize(value, Options));

    public static ApiResult Error(int status, string code, IReadOnlyList<FieldError>? fields = null) =>
        Json(status, new ErrorBody(code, fields));
}

record ErrorBody(string Error, IReadOnlyList<FieldError>? Fields);

static class RequestReader
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    public static bool TryRead(string body, out BookingRequest? request)
    {
        try { request = JsonSerializer.Deserialize<BookingRequest>(body, Options); }
        catch (JsonException) { request = null; }
        return request is not null;
    }
}

record BookingPage(IReadOnlyList<Booking> Items, int Page, int Size, int Total);

static class BookingQuery
{
    public static BookingPage Run(IEnumerable<Booking> all, string? room, DateOnly? day, int page, int size)
    {
        page = Math.Max(page, 1);
        size = size < 1 ? 10 : Math.Min(size, 50);

        var found = all
            .Where(b => room is null || b.Room == room)
            .Where(b => day is null || DateOnly.FromDateTime(b.Start) == day)
            .OrderBy(b => b.Start).ThenBy(b => b.Id)
            .ToList();

        long skip = (long)(page - 1) * size;
        List<Booking> items = skip >= found.Count ? [] : found.Skip((int)skip).Take(size).ToList();
        return new(items, page, size, found.Count);
    }
}

class BookingApi(BookingService service, IBookingStore store)
{
    public ApiResult Post(string body, DateTime now)
    {
        try
        {
            if (!RequestReader.TryRead(body, out var request)) return ApiResult.Error(400, "bad_json");
            return Create(request!, now);
        }
        catch (Exception e)
        {
            Console.Error.WriteLine(e);
            return ApiResult.Error(500, "internal");
        }
    }

    public ApiResult Create(BookingRequest request, DateTime now)
    {
        var result = service.Create(request, now);
        if (result.Errors.Count > 0) return ApiResult.Error(400, "validation", result.Errors);
        if (result.Conflict) return ApiResult.Error(409, "conflict");
        return ApiResult.Json(201, result.Booking!);
    }

    public ApiResult Get(int id) =>
        store.Find(id) is { } booking ? ApiResult.Json(200, booking) : ApiResult.Error(404, "not_found");

    public ApiResult Delete(int id) =>
        store.Remove(id) ? new ApiResult(204, "") : ApiResult.Error(404, "not_found");

    public ApiResult List(string? room, DateOnly? day, int page, int size) =>
        ApiResult.Json(200, BookingQuery.Run(store.All(), room, day, page, size));
}

static class QueryString
{
    // "room=a&page=2" -> словарь; %D0%93 превращается обратно в буквы
    public static Dictionary<string, string> Parse(string query) =>
        query.Split('&', StringSplitOptions.RemoveEmptyEntries)
            .Select(pair => pair.Split('=', 2))
            .Where(pair => pair.Length == 2)
            .GroupBy(pair => pair[0], pair => Uri.UnescapeDataString(pair[1]))
            .ToDictionary(g => g.Key, g => g.Last());
}

class BookingRouter(BookingApi api)
{
    public ApiResult Handle(string method, string url, string body, DateTime now)
    {
        var parts = url.Split('?', 2);
        var segments = parts[0].Split('/', StringSplitOptions.RemoveEmptyEntries);

        switch (segments)
        {
            case ["bookings"]:
                if (method == "POST") return api.Post(body, now);
                if (method == "GET") return List(parts.Length > 1 ? parts[1] : "");
                return ApiResult.Error(405, "method_not_allowed");

            case ["bookings", var text] when int.TryParse(text, out var id):
                if (method == "GET") return api.Get(id);
                if (method == "DELETE") return api.Delete(id);
                return ApiResult.Error(405, "method_not_allowed");

            default:
                return ApiResult.Error(404, "not_found");
        }
    }

    private ApiResult List(string text)
    {
        var query = QueryString.Parse(text);

        DateOnly? day = null;
        if (query.TryGetValue("day", out var dayText))
        {
            if (!DateOnly.TryParseExact(dayText, "yyyy-MM-dd", out var parsed))
                return ApiResult.Error(400, "bad_query");
            day = parsed;
        }

        int.TryParse(query.GetValueOrDefault("page"), out var page);
        int.TryParse(query.GetValueOrDefault("size"), out var size);
        return api.List(query.GetValueOrDefault("room"), day, page, size);
    }
}
