Модуль `typing` помогает, когда обычных типов мало:

```python
from typing import Literal, Protocol, TypedDict

class User(TypedDict):
    name: str
    age: int

class HasArea(Protocol):
    def area(self) -> float: ...

def sort_users(users: list[User], by: Literal["name", "age"]) -> list[User]:
    return sorted(users, key=lambda u: u[by])

def total(shapes: list[HasArea]) -> float:
    return sum(s.area() for s in shapes)

class Square:
    def area(self) -> float:
        return 4.0

print(sort_users([{"name": "Ян", "age": 30}, {"name": "Ася", "age": 20}], "age")[0])
print(total([Square()]))
```

Вывод:

```text
{'name': 'Ася', 'age': 20}
4.0
```

- `Literal` — только перечисленные значения. Опечатку `"agee"` найдёт проверка;
- `TypedDict` — словарь с известными ключами. Во время работы это обычный `dict`;
- `Protocol` описывает утиную типизацию: подходит любой объект с нужным методом, наследовать ничего не надо;
- `Any` отключает проверку для значения. Берите его, только если иначе никак.
