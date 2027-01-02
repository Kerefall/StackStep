Иногда важен порядок, в котором элементы забирают.

`Queue<T>` — очередь в кассу: первым пришёл, первым ушёл. `Stack<T>` — стопка тарелок: берут ту, что положили последней.

```csharp
Queue<string> calls = new();
calls.Enqueue("первый");
calls.Enqueue("второй");
Console.WriteLine(calls.Dequeue());

Stack<string> pages = new();
pages.Push("главная");
pages.Push("каталог");
Console.WriteLine(pages.Pop());
Console.WriteLine(pages.Peek());
Console.WriteLine(pages.Count);
```

Вывод:

```text
первый
каталог
главная
1
```

Очередь: `Enqueue` ставит в конец, `Dequeue` забирает из начала. Стопка: `Push` кладёт сверху, `Pop` снимает верхний. `Peek` у обеих показывает следующий элемент, не забирая его.

Забирать из пустой коллекции нельзя, возникнет ошибка. Проверяйте `Count > 0` или используйте `TryDequeue` и `TryPop`.

Стопка лежит в основе кнопок «Назад» и «Отменить», очередь — в основе обработки заказов и писем.
