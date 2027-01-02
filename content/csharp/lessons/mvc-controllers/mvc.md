**MVC** делит приложение на три роли: **модель** — данные и правила, **представление** — HTML-страница, **контроллер** принимает запрос, обращается к модели и выбирает ответ.

Контроллер — класс, где каждый метод отвечает за маршрут:

```csharp
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddControllers();
var app = builder.Build();
app.MapControllers();
app.Run();

[ApiController]
[Route("api/[controller]")]
public class BooksController : ControllerBase
{
    [HttpGet("{id:int}")]
    public ActionResult<Book> Get(int id) =>
        id == 1 ? new Book(1, "Мы") : NotFound();

    [HttpPost]
    public IActionResult Create(Book book) =>
        CreatedAtAction(nameof(Get), new { id = book.Id }, book);
}

public record Book(int Id, string Title);
```

`[controller]` превратится в `books`. `[ApiController]` сам вернёт `400`, если данные не прошли проверку.

Для страниц берут `AddControllersWithViews()` и базовый класс `Controller`: его метод `View()` подбирает HTML-шаблон.

Minimal API или контроллеры? Новые API Microsoft советует начинать с Minimal API: меньше кода и чуть быстрее. Контроллеры удобны в больших проектах с общими правилами и там, где они уже есть.
