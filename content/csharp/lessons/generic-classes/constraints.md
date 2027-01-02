Класс тоже может иметь параметр типа. Но внутри о `T` ничего не известно, и сравнить два значения через `>` нельзя. Если нужны особые умения, их требуют в **ограничении** `where`:

```csharp
var best = new Record<int>();
best.Offer(5);
best.Offer(12);
best.Offer(7);
Console.WriteLine(best.Value);

class Record<T> where T : IComparable<T>
{
    private bool hasValue;
    public T? Value { get; private set; }

    public void Offer(T candidate)
    {
        if (!hasValue || candidate.CompareTo(Value) > 0)
        {
            Value = candidate;
            hasValue = true;
        }
    }
}
```

Вывод:

```text
12
```

`IComparable<T>` — интерфейс «меня можно сравнить». `CompareTo` возвращает положительное число, если объект больше переданного.

Частые ограничения:

- `where T : class` — только ссылочные типы;
- `where T : struct` — только значимые;
- `where T : new()` — есть конструктор без параметров;
- `where T : ISender` — реализует интерфейс.

`new Record<object>()` не скомпилируется: `object` сравнивать не умеет.

Значение по умолчанию для любого типа даёт `default`: ноль для чисел, `null` для классов.
