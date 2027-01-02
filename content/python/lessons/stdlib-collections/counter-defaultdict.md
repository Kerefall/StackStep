Приёмы подсчёта и группировки уже есть в модуле `collections`:

```python
from collections import Counter, defaultdict, namedtuple

counts = Counter("барабан")
print(counts.most_common(2))
print(counts["я"])

groups = defaultdict(list)
for word in ["кот", "дом", "лиса"]:
    groups[len(word)].append(word)
print(dict(groups))

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p.x + p.y)
```

Вывод:

```text
[('а', 3), ('б', 2)]
0
{3: ['кот', 'дом'], 4: ['лиса']}
7
```

- `Counter` считает элементы. Для незнакомого ключа вернёт 0, а `most_common(n)` — самые частые.
- `defaultdict(list)` сам создаёт пустой список при первом обращении к ключу. Учтите: даже простое чтение `groups[99]` добавит такой ключ.
- `namedtuple` — кортеж, к полям которого обращаются по имени.

Ещё в модуле есть `deque`, двусторонняя очередь. Она понадобится нам в разделе об алгоритмах.
