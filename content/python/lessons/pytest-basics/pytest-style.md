**pytest** — сторонняя библиотека и самый популярный инструмент для тестов. Классы ей не нужны:

```python
import pytest

@pytest.fixture
def cart():
    return [100, 50]

def test_sum(cart):
    assert sum(cart) == 150

@pytest.mark.parametrize("text, expected", [("5", 5), (" 7 ", 7), ("-1", -1)])
def test_int(text, expected):
    assert int(text) == expected

def test_error():
    with pytest.raises(ValueError):
        int("пять")
```

- **Фикстура** готовит данные. Тест получает её, назвав параметр так же.
- `parametrize` превращает таблицу значений в отдельные тесты.
- При неудаче pytest показывает значения частей выражения, поэтому хватает простого `assert`.

## Попробуйте у себя

Установите `pip install pytest`, сохраните код в файл `test_cart.py` и выполните `pytest`. Он сам найдёт файлы `test_*.py` и `*_test.py`. Вы увидите `5 passed`.

Тесты `unittest` pytest тоже запускает, поэтому переходить можно постепенно. `unittest` берите, когда нельзя ставить сторонние пакеты.
