`List<T>` — это список элементов, который меняет размер. Вместо `T` пишут тип содержимого: `List<string>` — список строк.

```csharp
List<string> queue = ["Аня", "Борис"];

queue.Add("Вера");
queue.Insert(0, "Глеб");
queue.Remove("Борис");

Console.WriteLine(string.Join(", ", queue));
Console.WriteLine(queue.Count);
Console.WriteLine(queue[0]);
Console.WriteLine(queue.Contains("Борис"));
```

Вывод:

```text
Глеб, Аня, Вера
3
Глеб
False
```

- `Add` добавляет в конец, `Insert` — на указанное место;
- `Remove` удаляет первое совпадение, `RemoveAt(i)` — элемент по индексу;
- `Count` — число элементов. У массива и строки это `Length`, у списка — `Count`;
- `Sort()` упорядочивает числа по возрастанию.

Добавлять в конец быстро. Вставка в начало сдвигает все остальные элементы, на больших списках это заметно.

Создать пустой список можно так: `List<int> numbers = [];` или `var numbers = new List<int>();`.
