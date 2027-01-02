Если один тип — разновидность другого, его описывают через **наследование**:

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def pay(self):
        return self.salary

    def info(self):
        return f"{self.name}: {self.pay()}"

class Manager(Employee):
    def __init__(self, name, salary, bonus):
        super().__init__(name, salary)
        self.bonus = bonus

    def pay(self):
        return super().pay() + self.bonus

print(Employee("Ян", 100).info())
print(Manager("Ася", 100, 30).info())
print(isinstance(Manager("x", 1, 1), Employee))
```

Вывод:

```text
Ян: 100
Ася: 130
True
```

`Manager` получил всё, что есть у `Employee`, и **переопределил** метод `pay`. Метод `info` писать заново не пришлось. Он вызывает `self.pay()`, а Python берёт версию того класса, к которому относится объект.

`super()` обращается к родителю. Если наследник объявил свой `__init__`, родительский сам не запустится, его вызывают явно.

`isinstance` возвращает `True` и для родительского класса: менеджер — тоже сотрудник.
