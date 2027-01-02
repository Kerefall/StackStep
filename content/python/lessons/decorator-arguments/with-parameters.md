Иногда декоратору нужны настройки: `@repeat(3)`. Тогда сначала вызывается `repeat(3)`, а она возвращает сам декоратор. Получается три уровня:

```python
from functools import wraps

def repeat(times):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            return [fn(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)
def beep():
    return "бип"

print(beep())
```

Вывод:

```text
['бип', 'бип', 'бип']
```

Имя `_` означает «значение не нужно».

Если декораторов несколько, ближний к функции применяется первым.
