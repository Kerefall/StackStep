Попробуйте проверить метод, который внутри спрашивает текущее время:

`bool IsOpen() => DateTime.Now.Hour is >= 9 and < 18;`

Днём тест пройдёт, ночью упадёт. Мешает **скрытая зависимость**. Решение: получать её снаружи.

```csharp
var morning = new Shop(new FixedClock(10));
var night = new Shop(new FixedClock(23));
Console.WriteLine(morning.IsOpen());
Console.WriteLine(night.IsOpen());

interface IClock
{
    int Hour { get; }
}

class SystemClock : IClock
{
    public int Hour => DateTime.Now.Hour;
}

class FixedClock(int hour) : IClock
{
    public int Hour => hour;
}

class Shop(IClock clock)
{
    public bool IsOpen() => clock.Hour is >= 9 and < 18;
}
```

Вывод:

```text
True
False
```

Программа передаёт `SystemClock`, тест — `FixedClock`. Такой приём называют **внедрением зависимостей**, на нём построен весь ASP.NET Core.

Так же поступают с базой данных, сетью, случайными числами и отправкой писем.

Для времени в .NET уже есть готовый класс `TimeProvider`, свой интерфейс писать не обязательно.
