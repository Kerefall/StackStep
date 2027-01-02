Раньше мы группировали словарём вручную. `GroupBy` делает то же одной строкой: раскладывает элементы по ключу.

```csharp
List<Sale> sales =
[
    new("чай", 100),
    new("кофе", 300),
    new("чай", 50)
];

var totals = sales
    .GroupBy(s => s.Product)
    .Select(g => new { Product = g.Key, Count = g.Count(), Sum = g.Sum(s => s.Price) })
    .OrderByDescending(t => t.Sum);

foreach (var t in totals)
{
    Console.WriteLine($"{t.Product}: {t.Count} шт., {t.Sum}");
}

record Sale(string Product, int Price);
```

Вывод:

```text
кофе: 1 шт., 300
чай: 2 шт., 150
```

Каждая группа `g` — это ключ `g.Key` и набор элементов, к которому применимы все методы LINQ.

`new { ... }` без имени типа создаёт **анонимный объект**: удобно для промежуточных данных внутри метода.

Если нужен сразу словарь, есть `ToDictionary(g => g.Key, g => g.Sum(...))`: первая лямбда даёт ключ, вторая значение. При повторе ключа он вызовет ошибку, но после `GroupBy` ключи уже разные.
