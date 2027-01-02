Писать класс ради двух строк не обязательно. Модуль `contextlib` превращает в менеджер функцию с `yield`:

```python
from contextlib import contextmanager, suppress

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield name.upper()
    finally:
        print(f"</{name}>")

with tag("b") as t:
    print("текст", t)

with suppress(FileNotFoundError):
    open("нет-такого-файла.txt")
print("идём дальше")
```

Вывод:

```text
<b>
текст B
</b>
идём дальше
```

Код до `yield` — это вход. Значение после `yield` попадает в `as`. Код после — выход. `yield` должен сработать ровно один раз.

`try ... finally` здесь обязателен. Если в блоке `with` случится ошибка, она возникнет в функции на месте `yield`, и без `finally` уборка не выполнится.

`suppress` — готовый менеджер, который подавляет указанные исключения. Он короче, чем `try ... except ... pass`, и яснее выражает намерение.

В одном `with` можно открыть несколько ресурсов через запятую: `with open(a) as x, open(b) as y:`. Закроются они в обратном порядке.
