**Декоратор** принимает функцию и возвращает новую, которая делает что-то до или после исходной:

```python
from functools import wraps

def log(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        print("вызов", fn.__name__, args)
        result = fn(*args, **kwargs)
        print("результат", result)
        return result
    return wrapper

@log
def add(a, b):
    return a + b

add(2, 3)
print(add.__name__)
```

Вывод:

```text
вызов add (2, 3)
результат 5
add
```

Запись `@log` над функцией — это сокращение для `add = log(add)`. Знак `@` вы уже видели: `@property` и `@dataclass` — тоже декораторы.

Разберём по частям:

- `*args, **kwargs` позволяют обернуть функцию с любыми параметрами;
- `return result` обязателен, иначе обёрнутая функция начнёт возвращать `None`;
- `@wraps(fn)` сохраняет имя и docstring. Без него `add.__name__` был бы `wrapper`.

Декораторами добавляют то, что не относится к сути функции: журнал, замер времени, проверку прав, повтор при сбое.
