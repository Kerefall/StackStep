Заказы хранят номер покупателя, а имена лежат в другом списке. `Join` соединяет их по ключу:

```csharp
List<User> users = [new(1, "Ида"), new(2, "Пак")];
List<Order> orders = [new(1, ["мыло", "губка"]), new(2, ["чай"]), new(9, ["соль"])];

var lines = orders.Join(
    users,
    o => o.UserId,
    u => u.Id,
    (o, u) => $"{u.Name}: {o.Items.Count}");
Console.WriteLine(string.Join("; ", lines));

var allItems = orders.SelectMany(o => o.Items);
Console.WriteLine(string.Join(", ", allItems));

record User(int Id, string Name);
record Order(int UserId, List<string> Items);
```

Вывод:

```text
Ида: 2; Пак: 1
мыло, губка, чай, соль
```

Аргументы `Join`: второй список, ключ первого, ключ второго и то, что сделать из найденной пары. Заказ покупателя 9 пропал: пары для него нет. Чтобы сохранить и такие строки, в .NET 10 есть `LeftJoin`.

`SelectMany` разворачивает вложенные списки в один плоский. Обычный `Select` дал бы список списков.

Если по одному списку нужно искать много раз, удобнее заранее сделать словарь: `users.ToDictionary(u => u.Id)`.
