Класс `string` изменить нельзя, но добавить ему метод «снаружи» можно. Для этого в статическом классе пишут статический метод, а перед первым параметром ставят `this`:

```csharp
Console.WriteLine("Длинное описание товара".Shorten(7));
Console.WriteLine("Чай".Shorten(7));

static class StringExtensions
{
    public static string Shorten(this string text, int max)
    {
        return text.Length <= max ? text : text[..max] + "…";
    }
}
```

Вывод:

```text
Длинное…
Чай
```

Вызов выглядит так, будто `Shorten` всегда был у строки. На деле это обычный статический метод, а `"Чай"` передаётся первым аргументом. Доступа к закрытым полям типа он не получает.

Весь LINQ — это методы-расширения для `IEnumerable<T>`. Если `Where` «пропал», скорее всего, не подключено пространство имён `System.Linq`.
