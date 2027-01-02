Если значение задают при создании и больше не меняют, пишут `init`. Слово `required` заставляет указать его обязательно:

```csharp
var city = new City { Name = "Томск", Population = -5 };
Console.WriteLine($"{city.Name} {city.Population}");

class City
{
    public required string Name { get; init; }

    public int Population
    {
        get;
        set => field = value < 0 ? 0 : value;
    }
}
```

Вывод:

```text
Томск 0
```

В `set` входящее значение называется `value`. Слово `field` (появилось в C# 14) — это скрытое поле, где свойство хранит данные. В коде постарше вместо него объявляют отдельное поле `private int population;`.

Без `Name` объект `City` не создать, компилятор напомнит о пропуске.
