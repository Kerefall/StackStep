`unittest` входит в Python. Его прежнее имя, PyUnit, ещё встречается в статьях. Тесты — это методы с именем `test_...` в классе-наследнике `TestCase`:

```python
import unittest

def divide(a, b):
    return a / b

class DivideTest(unittest.TestCase):
    def setUp(self):
        self.big = 100

    def test_result(self):
        self.assertEqual(divide(self.big, 4), 25)

    def test_zero(self):
        with self.assertRaises(ZeroDivisionError):
            divide(1, 0)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(DivideTest)
result = suite.run(unittest.TestResult())
print(result.testsRun, len(result.failures))
```

Вывод:

```text
2 0
```

- `setUp` выполняется перед **каждым** тестом, `tearDown` — после каждого. Тесты не должны зависеть друг от друга.
- `assertEqual`, `assertIn`, `assertAlmostEqual` при неудаче показывают оба значения.
- `assertRaises` проверяет, что исключение возникло.

Последние строки запускают тесты вручную, чтобы пример работал в браузере. На компьютере пишут команду `python -m unittest`: она сама найдёт файлы `test*.py`.
