Маршрут — это метод и образец адреса. Части в фигурных скобках становятся параметрами:

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Catalog>();
var app = builder.Build();

app.MapGet("/books/{id:int}", (int id, Catalog catalog) =>
    catalog.Find(id) is { } title ? Results.Ok(title) : Results.NotFound());

app.MapGet("/search", (string q, int page = 1) => $"{q}, страница {page}");

app.MapPost("/books", (NewBook book) => Results.Created("/books/7", book));

app.Run();

record NewBook(string Title, int Pages);

class Catalog
{
    public string? Find(int id) => id == 1 ? "Мы" : null;
}
```

Источник значения ASP.NET Core определяет сам:

- имя есть в маршруте — из пути;
- простой тип — из параметров после `?`;
- зарегистрированный сервис — из контейнера;
- сложный тип — из тела запроса, то есть из JSON.

`{id:int}` — ограничение: адрес `/books/abc` не подойдёт и даст `404`. Если обязательного `q` нет, ответом будет `400`.

Такой стиль называют **Minimal API**.
