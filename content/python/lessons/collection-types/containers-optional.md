Типу `list` можно указать содержимое в квадратных скобках:

```python
def count_by_city(users: list[dict[str, str]]) -> dict[str, int]:
    result: dict[str, int] = {}
    for user in users:
        result[user["city"]] = result.get(user["city"], 0) + 1
    return result

def find(names: list[str], prefix: str) -> str | None:
    for name in names:
        if name.startswith(prefix):
            return name
    return None

print(count_by_city([{"city": "Омск"}]))
print(find(["Оля"], "Я"))
```

Вывод:

```text
{'Омск': 1}
None
```

- `tuple[str, int]` — пара из строки и числа, `tuple[int, ...]` — сколько угодно чисел;
- `str | None` — строка или ничего. Проверяющая программа заставит сначала исключить `None`;
- `int | float` — один из двух типов.

Для параметров берите типы пошире: `Iterable[str]` из `collections.abc` примет и список, и множество, и генератор. Для результата — конкретный тип.

В старом коде вы встретите `List[str]` и `Optional[str]` из модуля `typing`. Это то же самое, что `list[str]` и `str | None`.
