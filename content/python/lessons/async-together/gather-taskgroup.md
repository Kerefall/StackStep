Два `await` подряд выполняются по очереди. Чтобы ожидания совместились, корутины запускают вместе:

```python
import asyncio

async def load(name, delay):
    await asyncio.sleep(delay)
    print("загружен", name)
    return name.upper()

async def main():
    print(await asyncio.gather(load("a", 0.03), load("b", 0.01)))

    async with asyncio.TaskGroup() as tg:
        first = tg.create_task(load("c", 0.01))
        second = tg.create_task(load("d", 0.02))
    print(first.result(), second.result())

asyncio.run(main())
```

Вывод:

```text
загружен b
загружен a
['A', 'B']
загружен c
загружен d
C D
```

Загрузка `b` закончилась раньше, но `gather` вернул результаты **в порядке аргументов**.

`TaskGroup` (с Python 3.11) ждёт все задачи в конце блока. Если одна упала, остальные отменяются, а ошибки приходят вместе в `ExceptionGroup`. При ошибке в `gather` остальные продолжают работать сами по себе. Поэтому для новых программ группа надёжнее.

Отдельную задачу запускает `asyncio.create_task`. Сохраняйте её в переменную: без ссылки задача может исчезнуть, не доработав.
