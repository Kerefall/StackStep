Методы `glob` и `rglob` находят файлы по шаблону:

```python
from pathlib import Path

root = Path("site")
(root / "img").mkdir(parents=True)
for name in ["a.txt", "b.txt", "c.md", "img/d.txt"]:
    (root / name).write_text("")

print(sorted(p.name for p in root.glob("*.txt")))
print(len(list(root.rglob("*.txt"))))
```

Вывод:

```text
['a.txt', 'b.txt']
3
```

Звёздочка заменяет любые символы имени, `?` — ровно один, `[ab]` — один из перечисленных. `glob` смотрит в самой папке, `rglob` — ещё и во всех вложенных.

Есть и отдельный модуль `glob`: `glob.glob("site/**/*.txt", recursive=True)` вернёт список строк. Он старше, вы встретите его в чужом коде.

Порядок файлов не гарантирован, поэтому результат сортируют через `sorted`. Запись внутри `sorted` в примере — генераторное выражение, скоро разберём и его.
