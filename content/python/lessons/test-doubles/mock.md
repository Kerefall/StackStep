Тест не должен отправлять настоящие письма. Вместо настоящего объекта в него передают заглушку. Стандартный модуль `unittest.mock` создаёт её в одну строку:

```python
from unittest.mock import Mock

def remind(users, mailer):
    for user in users:
        if user["debt"] > 0:
            mailer.send(user["email"], "Оплатите счёт")

mailer = Mock()
remind([{"email": "a@x", "debt": 5}, {"email": "b@x", "debt": 0}], mailer)
print(mailer.send.call_count)
mailer.send.assert_called_once_with("a@x", "Оплатите счёт")

clock = Mock(return_value=12)
print(clock())
```

Вывод:

```text
1
12
```

`Mock` принимает любые вызовы и запоминает их. `return_value` задаёт ответ, `side_effect` — исключение или список ответов по очереди.

Подмена удалась, потому что функция **получает** `mailer` параметром. Если бы она создавала его внутри, пришлось бы подменять имя в модуле через `patch`.

Не заменяйте всё подряд: тест, где заглушка проверяет заглушку, ничего не доказывает. Подменяйте сеть, время, случайность и платежи.
