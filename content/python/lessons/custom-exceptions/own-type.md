Одного `ValueError` мало, когда вызывающему коду нужно различать причины. Тогда создают свой тип. Подробно слово `class` разберём в модуле об ООП, а здесь хватит двух строк:

```python
class NotEnoughStock(Exception):
    """Товара на складе меньше, чем нужно."""

def reserve(stock, count):
    if count > stock:
        raise NotEnoughStock(f"есть {stock}, нужно {count}")
    return stock - count

try:
    reserve(3, 5)
except NotEnoughStock as e:
    print("Предложим предзаказ:", e)
```

Вывод:

```text
Предложим предзаказ: есть 3, нужно 5
```

`(Exception)` означает, что новый тип — разновидность общего `Exception`. Поэтому `except Exception` поймает и его.

## Сохранить причину

Иногда низкоуровневую ошибку заменяют понятной. Запись `from` сохранит исходную, и в отчёте будут видны обе:

```python
class ConfigError(Exception):
    pass

def read_port(settings):
    try:
        return int(settings["port"])
    except (KeyError, ValueError) as e:
        raise ConfigError("не удалось прочитать порт") from e

try:
    read_port({"port": "abc"})
except ConfigError as e:
    print(e, "|", type(e.__cause__).__name__)
```

Вывод:

```text
не удалось прочитать порт | ValueError
```
