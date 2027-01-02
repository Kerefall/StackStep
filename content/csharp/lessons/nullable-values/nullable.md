Температура 0 и «датчик не ответил» — не одно и то же. Обычный `int` не умеет быть пустым, а `int?` умеет:

```csharp
int? temperature = null;
Console.WriteLine(temperature.HasValue);
Console.WriteLine(temperature ?? -999);

temperature = 0;
if (temperature is int t)
{
    Console.WriteLine($"сейчас {t}");
}
Console.WriteLine(temperature + 5);
```

Вывод:

```text
False
-999
сейчас 0
5
```

У `int?` есть `HasValue` (значение есть?) и `Value` (само значение). Чтение `Value` при отсутствии значения вызовет ошибку, поэтому удобнее `??` или `is int t`.

Вычисления с `null` дают `null`: если бы температура осталась неизвестной, `temperature + 5` тоже была бы неизвестна. А сравнения `>` и `<` с `null` всегда ложны.

Так можно сделать с любым значимым типом: `bool?`, `decimal?`, `DateTime?`.
