`switch` умеет не только сравнивать числа. Он проверяет тип, заглядывает в свойства и сравнивает их с образцом:

```csharp
Console.WriteLine(Fee(new Car(Seats: 2, Electric: true)));
Console.WriteLine(Fee(new Car(Seats: 7, Electric: false)));
Console.WriteLine(Fee(new Truck(Tons: 12)));

int Fee(object vehicle) => vehicle switch
{
    Car { Electric: true } => 0,
    Car { Seats: > 5 } => 300,
    Car => 200,
    Truck t when t.Tons > 10 => 1000,
    Truck(var tons) => tons * 50,
    _ => throw new ArgumentException("неизвестный транспорт")
};

record Car(int Seats, bool Electric);
record Truck(int Tons);
```

Вывод:

```text
0
300
1000
```

Что здесь использовано:

- `Car { Electric: true }` — тип и значение свойства;
- `{ Seats: > 5 }` — сравнение внутри образца;
- `when` — дополнительное условие;
- `Truck(var tons)` — раскладывает запись на части.

Порядок важен: сначала частные случаи, потом общие. Если общий `Car` поставить первым, компилятор сообщит, что следующие строки недостижимы.

Образцы работают и в `if`: `if (order is { Paid: true, Sum: > 1000 })`.
