Опишите dataclass `Item` с полями `name: str`, `price: int`, `count: int = 1` и свойством `total`. Если `price` отрицательная, при создании должна возникать `ValueError`.

```text
Item("чай", 90)           →  Item(name='чай', price=90, count=1)
Item("чай", 90, 3).total  →  270
```
