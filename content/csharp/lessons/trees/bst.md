В **дереве** у узла может быть несколько следующих. Двоичное дерево поиска держит правило: слева от узла значения меньше, справа — больше. Поэтому поиск на каждом шаге отбрасывает целую ветвь:

```csharp
var tree = new Tree(50, new Tree(20, null, new Tree(30)), new Tree(70));
Console.WriteLine(Contains(tree, 30));
Console.WriteLine(Contains(tree, 60));
Console.WriteLine(Height(tree));

bool Contains(Tree? t, int value)
{
    if (t == null) return false;
    if (value == t.Value) return true;
    return Contains(value < t.Value ? t.Left : t.Right, value);
}

int Height(Tree? t) => t == null ? 0 : 1 + Math.Max(Height(t.Left), Height(t.Right));

record Tree(int Value, Tree? Left = null, Tree? Right = null);
```

Вывод:

```text
True
False
3
```

Рекурсия здесь естественна: ветвь дерева — тоже дерево.

Если ветви примерно равны, поиск занимает `O(log n)`. Если добавлять числа по возрастанию, дерево вытянется в цепочку, и поиск станет `O(n)`. Чтобы этого не было, настоящие реализации **балансируют** дерево. Так работают `SortedSet<T>` и `SortedDictionary<TKey, TValue>`.

На похожих деревьях построены индексы баз данных.
