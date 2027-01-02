Создайте исключение `InvalidOrder` и функцию `check_order(order)`. Словарь `order` должен содержать `"item"` (непустая строка) и `"count"` (число больше нуля). При нарушении вызовите `InvalidOrder`. Если всё верно, верните `True`.

```text
check_order({"item": "лампа", "count": 2})  →  True
```
