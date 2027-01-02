Когда вы пишете `a + b`, Python вызывает `a.__add__(b)`. Определите этот метод, и ваши объекты научатся складываться:

```python
class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

print(Vector(1, 2) + Vector(3, 4))
print(Vector(1, 2) == Vector(1, 2))
```

Вывод:

```text
Vector(4, 6)
True
```

- `__repr__` — вид объекта для разработчика. Без него вы увидите что-то вроде `<Vector object at 0x10...>`. Для красивого вывода пользователю есть `__str__`.
- `__eq__` — сравнение `==`. По умолчанию объект равен только самому себе. `NotImplemented` говорит «не умею сравнивать с таким типом».
- `__len__`, `__getitem__`, `__contains__` — для `len(x)`, `x[i]`, `a in x`.
- `__lt__` — для `<`, его использует и сортировка.

Если определить `__eq__` без `__hash__`, объект нельзя будет положить в множество или сделать ключом словаря.
