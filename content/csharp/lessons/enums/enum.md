Статус заказа можно хранить числом: 0 — новый, 1 — оплачен. Но что такое `if (status == 2)`, через месяц никто не вспомнит. **Перечисление** даёт вариантам имена:

```csharp
var status = OrderStatus.Paid;

string text = status switch
{
    OrderStatus.New => "ждёт оплаты",
    OrderStatus.Paid => "собираем",
    OrderStatus.Sent => "в пути",
    _ => "неизвестно"
};
Console.WriteLine(text);
Console.WriteLine(status);
Console.WriteLine((int)status);

enum OrderStatus
{
    New,
    Paid,
    Sent
}
```

Вывод:

```text
собираем
Paid
1
```

Внутри это целые числа, начиная с нуля. Число можно получить приведением, а номера — задать самим: `Sent = 10`.

Компилятор не даст сравнить статус со строкой или случайно передать день недели.

Осторожно: приведение `(OrderStatus)99` сработает без ошибки, хотя такого варианта нет. Поэтому в `switch` оставляют ветку `_`. Проверить число заранее поможет `Enum.IsDefined`.
