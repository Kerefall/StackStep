**Метод** — функция внутри класса. Первый параметр `self` даёт ей доступ к атрибутам:

```python
class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError("сумма должна быть больше нуля")
        self.balance += amount

    def report(self):
        return f"{self.owner}: {self.balance} руб."

acc = Account("Ким")
acc.deposit(500)
acc.deposit(250)
print(acc.report())
```

Вывод:

```text
Ким: 750 руб.
```

Вызов `acc.deposit(500)` Python превращает в `Account.deposit(acc, 500)`. Вот откуда берётся `self`.

Забудете `self` в описании — получите ошибку вида `takes 1 positional argument but 2 were given`. Забудете `self.` внутри метода — создадите локальную переменную, и она исчезнет после вызова.

Преимущество класса здесь в том, что правило «сумма больше нуля» живёт рядом с данными, которые оно защищает.
