Код ниже не спрашивает, какой перед ним объект. Ему нужен только метод `area`:

```python
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        """Вернуть площадь."""

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

class Rect(Shape):
    def __init__(self, a, b):
        self.a, self.b = a, b

    def area(self):
        return self.a * self.b

print(sum(s.area() for s in [Square(3), Rect(2, 5)]))
try:
    Shape()
except TypeError:
    print("Shape создать нельзя")
```

Вывод:

```text
19
Shape создать нельзя
```

Это **полиморфизм**: вызов один, а действие зависит от объекта. Новая фигура добавится без правок в коде подсчёта, длинная цепочка `if` не понадобится.

Общий родитель для этого не обязателен. Python смотрит, есть ли метод, а не на происхождение: «если крякает как утка, это утка».

**Абстрактный класс** (`ABC`) нужен, когда вы хотите заранее потребовать метод. Наследника без `area` создать не получится.
