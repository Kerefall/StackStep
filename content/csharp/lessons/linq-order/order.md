`OrderBy` упорядочивает по возрастанию признака, `OrderByDescending` — по убыванию. При равенстве в дело вступает `ThenBy`:

```csharp
List<Player> players =
[
    new("Роман", 70),
    new("Алла", 95),
    new("Борис", 70)
];

var table = players
    .OrderByDescending(p => p.Score)
    .ThenBy(p => p.Name, StringComparer.Ordinal)
    .Take(2);

foreach (var p in table)
{
    Console.WriteLine($"{p.Name} {p.Score}");
}

record Player(string Name, int Score);
```

Вывод:

```text
Алла 95
Борис 70
```

`Take(2)` берёт первые два элемента, `Skip(2)` пропускает их. Вместе они дают страницы списка: `Skip(20).Take(10)` — третья страница по десять.

`StringComparer.Ordinal` просит сравнивать строки по кодам символов. Без него порядок зависит от настроек компьютера, об этом был урок о сравнении строк.

Если сравнивать нужно сами элементы, пишут просто `Order()`.

Второй `OrderBy` вместо `ThenBy` — ошибка: он отсортирует всё заново, и первый порядок потеряется.
