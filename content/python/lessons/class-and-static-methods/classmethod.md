Обычный метод получает объект. Есть ещё два вида:

```python
class Color:
    def __init__(self, r, g, b):
        self.r, self.g, self.b = r, g, b

    @classmethod
    def from_hex(cls, text):
        parts = [int(text[i:i + 2], 16) for i in (1, 3, 5)]
        return cls(*parts)

    @staticmethod
    def is_valid(text):
        return len(text) == 7 and text[0] == "#"

c = Color.from_hex("#ff8000")
print(c.r, c.g, c.b)
print(Color.is_valid("red"))
```

Вывод:

```text
255 128 0
False
```

- `@classmethod` получает первым аргументом **класс** (`cls`). Главное применение — дополнительный способ создать объект: из строки, словаря, файла.
- `@staticmethod` не получает ни объекта, ни класса. Это обычная функция, которую положили в класс ради порядка.

Почему `cls(...)`, а не `Color(...)`? У наследника `cls` будет самим наследником, и `from_hex` создаст объект правильного типа.

Если статический метод не связан с классом по смыслу, вынесите его в обычную функцию модуля.
