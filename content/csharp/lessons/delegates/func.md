Метод можно положить в переменную и вызвать через неё. Типы таких переменных:

- `Func<int, string>` — принимает `int`, возвращает `string` (последний тип — всегда результат);
- `Action<int>` — принимает `int`, ничего не возвращает;
- `Predicate<int>` — принимает `int`, возвращает `bool`.

```csharp
Func<int, int> operation = Double;
Console.WriteLine(operation(5));

operation = x => x + 100;
Console.WriteLine(operation(5));

Repeat(3, i => Console.Write($"[{i}]"));

int Double(int x) => x * 2;

void Repeat(int times, Action<int> action)
{
    for (int i = 0; i < times; i++)
    {
        action(i);
    }
}
```

Вывод:

```text
10
105
[0][1][2]
```

`x => x + 100` — это **лямбда**: функция без имени, записанная на месте. Слева от стрелки параметры, справа результат. Если параметров два, нужны скобки: `(a, b) => a + b`.

Обратите внимание: `operation = Double` без круглых скобок. Со скобками метод вызвался бы, а нам нужен он сам.

Общее название таких типов — **делегаты**.
