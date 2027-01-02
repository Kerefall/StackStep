Для класса, который в основном хранит данные, `__init__`, `__repr__` и `__eq__` пишутся по одному шаблону. Их создаст декоратор `@dataclass`:

```python
from dataclasses import dataclass, field

@dataclass
class Task:
    title: str
    priority: int = 1
    tags: list[str] = field(default_factory=list)

a = Task("позвонить")
b = Task("позвонить")
a.tags.append("дом")
print(a)
print(b == Task("позвонить"), a == b)
```

Вывод:

```text
Task(title='позвонить', priority=1, tags=['дом'])
True False
```

После двоеточия указан тип поля. Это **аннотация**: она обязательна, чтобы поле заметили, но значения Python не проверяет. Аннотациям посвящён отдельный модуль.

Написать `tags: list[str] = []` нельзя, dataclass сразу вызовет `ValueError`: список стал бы общим. `default_factory=list` создаёт новый для каждого объекта.

Полезные параметры:

- `@dataclass(frozen=True)` запрещает менять поля и позволяет класть объекты в множество;
- `order=True` добавляет сравнения `<` и `>` по порядку полей.

Проверки и вычисления после создания помещают в метод `__post_init__`.
