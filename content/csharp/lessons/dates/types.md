В .NET время описывают разные типы, и путать их не стоит:

- `DateOnly` — дата: день рождения, срок сдачи;
- `TimeOnly` — время на часах;
- `TimeSpan` — длительность: 2 часа 15 минут;
- `DateTimeOffset` — точный момент вместе со сдвигом от всемирного времени.

```csharp
var start = new DateOnly(2028, 2, 27);
var end = start.AddDays(3);
Console.WriteLine($"{end:yyyy-MM-dd}");
Console.WriteLine(end.DayNumber - start.DayNumber);

TimeSpan trip = TimeSpan.FromMinutes(135);
Console.WriteLine($"{trip.Hours} ч {trip.Minutes} мин");
Console.WriteLine(trip.TotalMinutes);
```

Вывод:

```text
2028-03-01
3
2 ч 15 мин
135
```

Високосный год учтён сам. `Hours` — часть длительности, `TotalHours` — вся длительность в часах.

Момент события сохраняйте во всемирном времени: `DateTimeOffset.UtcNow`. В местное переводите только при показе. Иначе перевод часов или сервер в другой стране испортит порядок событий.

Формат `yyyy-MM-dd` однозначен и одинаков везде. Буквы `MM` — месяц, `mm` — минуты.
