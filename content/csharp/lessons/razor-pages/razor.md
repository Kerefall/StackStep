**Razor** — шаблонизатор ASP.NET Core: обычный HTML, где знак `@` переключает на C#. В подходе **Razor Pages** страница — это пара файлов. Создать проект: `dotnet new webapp`.

```csharp
// Pages/Books.cshtml.cs — данные и обработка
public class BooksModel(Catalog catalog) : PageModel
{
    public List<string> Titles { get; private set; } = [];

    [BindProperty]
    public string NewTitle { get; set; } = "";

    public void OnGet() => Titles = catalog.All();

    public IActionResult OnPost()
    {
        catalog.Add(NewTitle);
        return RedirectToPage();
    }
}
```

```html
@page
@model BooksModel
<ul>
  @foreach (var title in Model.Titles) { <li>@title</li> }
</ul>
<form method="post">
  <input asp-for="NewTitle" />
  <button>Добавить</button>
</form>
```

Адрес определяется именем файла: `/Books`. `OnGet` показывает страницу, `OnPost` принимает форму.

После отправки формы сервер делает перенаправление. Без него обновление страницы отправило бы данные второй раз.

Всё, что выводит `@`, **экранируется**: `<script>` из чужого текста станет безобидной надписью.
