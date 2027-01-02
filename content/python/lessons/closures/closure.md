Функцию можно создать внутри другой и вернуть как результат:

```python
def make_tax(percent):
    def add_tax(price):
        return price * (100 + percent) / 100
    return add_tax

vat = make_tax(20)
food = make_tax(10)
print(vat(500), food(500))
```

Вывод:

```text
600.0 550.0
```

`make_tax` уже закончила работу, но `add_tax` помнит `percent`. Такую функцию вместе с запомненными переменными называют **замыканием**. У `vat` и `food` они разные.

Чтобы **изменить** внешнюю переменную, нужно слово `nonlocal`:

```python
def make_counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

tick = make_counter()
tick()
print(tick())
```

Вывод:

```text
2
```

Без `nonlocal` Python счёл бы `count` локальной и вызвал `UnboundLocalError`.

Замыкание помнит **переменную**, а не её значение в момент создания. Если переменная потом изменилась, функция увидит новое значение.
