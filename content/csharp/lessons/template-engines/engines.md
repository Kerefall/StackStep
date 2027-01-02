Razor превращает шаблон в код C#. Для страниц это отлично. Но если шаблоны писем редактируют сотрудники через админку, давать им писать C# на вашем сервере опасно.

Для такого есть отдельные **шаблонизаторы** с собственным простым языком:

- **Scriban** — быстрый, с циклами, условиями и функциями;
- **Fluid** — реализация языка **Liquid**, знакомого по магазинам Shopify.

```csharp
var template = Scriban.Template.Parse("Здравствуйте, {{ name }}! Товаров: {{ items.size }}");
string text = template.Render(new { Name = "Ира", Items = new[] { "чай", "мёд" } });

var parser = new Fluid.FluidParser();
if (parser.TryParse("Здравствуйте, {{ name }}!", out var fluid, out var error))
{
    var context = new Fluid.TemplateContext(new { name = "Ира" });
    Console.WriteLine(fluid.Render(context));
}
```

Имя `Name` в Scriban по умолчанию записывают как `name`.

Обе библиотеки открытые: Scriban под лицензией BSD, Fluid под MIT. Они не дают шаблону доступа к произвольному коду, но для чужих шаблонов задайте ещё и ограничения на число шагов.

И помните об экранировании: при выводе в HTML его нужно включить отдельно, как защиту от вставки скриптов.
