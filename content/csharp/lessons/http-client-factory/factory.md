Ваш сервер и сам бывает клиентом: курсы валют, доставка, карты. Запросы отправляет `HttpClient`. Создавать его на каждый запрос нельзя: закрытые подключения ещё долго занимают порты, и под нагрузкой они кончатся. Держать один вечно тоже плохо: он может не заметить, что адрес сервера сменился.

Обе беды решает **фабрика**. Проще всего типизированный клиент:

```csharp
using System.Net;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddHttpClient<RatesClient>(c =>
{
    c.BaseAddress = new Uri("https://rates.example/");
    c.Timeout = TimeSpan.FromSeconds(5);
});
var app = builder.Build();
app.MapGet("/rate/{code}", (string code, RatesClient rates, CancellationToken token) =>
    rates.GetAsync(code, token));
app.Run();

record Rate(string Code, decimal Value);

class RatesClient(HttpClient http)
{
    public async Task<Rate?> GetAsync(string code, CancellationToken token)
    {
        using var response = await http.GetAsync($"rates/{Uri.EscapeDataString(code)}", token);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<Rate>(token);
    }
}
```

`HttpClient` **не бросает** исключение при кодах 404 и 500: проверяйте ответ сами или вызывайте `EnsureSuccessStatusCode`. `Uri.EscapeDataString` не даст чужому тексту изменить адрес.

Если есть описание OpenAPI, код клиента можно сгенерировать.
