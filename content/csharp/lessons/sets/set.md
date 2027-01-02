`HashSet<T>` хранит значения без повторов. Его главный вопрос — «есть ли такой элемент?», и отвечает он быстро при любом размере:

```csharp
HashSet<string> visited = ["Рим", "Париж"];

Console.WriteLine(visited.Add("Осло"));
Console.WriteLine(visited.Add("Рим"));
Console.WriteLine(visited.Count);

HashSet<string> wanted = ["Рим", "Токио"];
wanted.ExceptWith(visited);
Console.WriteLine(string.Join(",", wanted));
```

Вывод:

```text
True
False
3
Токио
```

`Add` возвращает `true`, если элемент новый, и `false`, если он уже был. Это удобный способ заметить повтор.

Множества умеют сравнивать себя с другими наборами:

- `ExceptWith` — убрать общие элементы;
- `IntersectWith` — оставить только общие;
- `UnionWith` — добавить всё из другого набора.

Индексов у множества нет, порядок не гарантирован. `Contains` у списка просматривает элементы по одному, а у множества сразу идёт в нужное место.
