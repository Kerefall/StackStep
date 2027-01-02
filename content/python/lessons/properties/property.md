Вычисляемое значение удобно читать как обычный атрибут. Для этого перед методом пишут `@property`:

```python
class Room:
    def __init__(self, width, length):
        self.width = width
        self.length = length

    @property
    def area(self):
        return self.width * self.length

    @property
    def width(self):
        return self._width

    @width.setter
    def width(self, value):
        if value <= 0:
            raise ValueError("ширина должна быть больше нуля")
        self._width = value

r = Room(3, 4)
print(r.area)
r.width = 5
print(r.area)
```

Вывод:

```text
12
20
```

`area` вызывается без скобок и всегда считается заново, поэтому не устаревает.

Метод с `@width.setter` срабатывает при присваивании `r.width = 5`, в том числе внутри `__init__`. Само значение хранится под другим именем, `_width`. Если записать в сеттере `self.width = value`, он вызовет сам себя, и программа упадёт с `RecursionError`.

Не делайте геттеры и сеттеры «на всякий случай». Начните с обычного атрибута: превратить его в свойство можно позже, вызывающий код не изменится.
